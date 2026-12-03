// After a game, the player can say how it went: well, so-so or not at all. The vote goes to NX2 Compat with the build
// of the emulator, the graphics card maker and the system, nothing else, and counts there like the other reports.
// Kept in Manager: vote-ask.json (the game just played, until answered), votes.json (when each game was last voted),
// vote-id (a random id drawn once, so that a new vote replaces the last one and "forget my votes" works).
use crate::core::manager_dir;
use anyhow::{anyhow, bail, Result};
use serde_json::{json, Map, Value};
use std::fs;
use std::path::PathBuf;

const SERVER: &str = "https://nx2-vote.nx2-launcher.workers.dev";
/// Shorter than this, a game says too little to vote on.
pub const MIN_SECONDS: u64 = 600;
/// A game asked about no more than once in this time.
const AGAIN_SECS: u64 = 7 * 86400;
/// Past this, the game is too far back to be asked about.
const ASK_FOR_SECS: u64 = 3 * 86400;

fn ask_file() -> PathBuf { manager_dir().join("vote-ask.json") }
fn votes_file() -> PathBuf { manager_dir().join("votes.json") }
fn id_file() -> PathBuf { manager_dir().join("vote-id") }

fn read(p: &PathBuf) -> Option<Value> {
    serde_json::from_str(&fs::read_to_string(p).ok()?).ok()
}

/// A game is known by its program id, so that renaming its file keeps its votes.
fn key(file: &str) -> String {
    crate::config::game_id(file).unwrap_or_else(|| file.to_string())
}

fn last_votes() -> Map<String, Value> {
    read(&votes_file()).and_then(|v| v.as_object().cloned()).unwrap_or_default()
}

/// Called when a game closes: a long enough game is asked about, unless it was lately.
pub fn game_ended(file: &str, emu: &str, seconds: u64) {
    if file.is_empty() || seconds < MIN_SECONDS || !crate::core::load_settings().vote_ask { return; }
    let now = crate::playtime::now();
    if last_votes().get(&key(file)).and_then(Value::as_u64).is_some_and(|t| now < t + AGAIN_SECS) { return; }
    let _ = fs::create_dir_all(manager_dir());
    let _ = fs::write(ask_file(), json!({ "file": file, "emu": emu, "seconds": seconds, "end": now }).to_string());
}

/// The game to ask about, with the emulator of NX2 Compat it was played with and its build. None when there is
/// nothing to ask, or when NX2 Compat does not count that emulator.
pub fn pending() -> Option<Value> {
    let a = read(&ask_file())?;
    let (file, emu) = (a["file"].as_str()?.to_string(), a["emu"].as_str()?.to_string());
    let fresh = a["end"].as_u64().is_some_and(|t| crate::playtime::now() < t + ASK_FOR_SECS);
    let known = crate::games::rom_files().contains(&file);
    let Some((fork, name, build)) = (fresh && known && crate::core::load_settings().vote_ask).then(|| crate::compat::counted_as(&emu)).flatten() else {
        let _ = fs::remove_file(ask_file());
        return None;
    };
    Some(json!({ "file": file, "game": crate::games::display_name(&file), "emu": emu, "fork": fork, "forkName": name, "build": build }))
}

/// Not now: the game is not asked about again until it is played again.
pub fn skip() {
    let _ = fs::remove_file(ask_file());
}

/// The random id of this install, drawn the first time.
fn voter() -> Result<String> {
    if let Some(id) = fs::read_to_string(id_file()).ok().map(|s| s.trim().to_string()).filter(|s| s.len() >= 16) {
        return Ok(id);
    }
    let mut b = [0u8; 24];
    getrandom::fill(&mut b).map_err(|e| anyhow!("{e}"))?;
    use base64::Engine;
    let id = base64::engine::general_purpose::URL_SAFE_NO_PAD.encode(b);
    fs::create_dir_all(manager_dir())?;
    fs::write(id_file(), &id)?;
    Ok(id)
}

/// What is sent for a vote: no file name, no path, no exact card, only what NX2 Compat counts.
fn body(voter: &str, game_id: Option<String>, name: &str, fork: &str, build: &str, gpu: &str, os: &str, result: &str) -> Value {
    json!({ "voter": voter, "game": game_id.unwrap_or_default(), "name": name, "fork": fork, "build": build, "gpu": gpu, "os": os, "result": result })
}

/// Sends the vote for the game asked about.
pub fn send(result: &str) -> Result<String> {
    if !["good", "mid", "bad"].contains(&result) { bail!("Vote inconnu."); }
    let p = pending().ok_or_else(|| anyhow!("Plus rien à noter pour ce jeu."))?;
    let file = p["file"].as_str().unwrap_or_default();
    let b = body(&voter()?, crate::config::game_id(file), p["game"].as_str().unwrap_or_default(), p["fork"].as_str().unwrap_or_default(),
        p["build"].as_str().unwrap_or_default(), &crate::compat::gpu_vendor(), crate::compat::os_name(), result);
    crate::net::post_json(&format!("{SERVER}/v1/vote"), &b).map_err(|e| anyhow!("Vote non envoyé : {e}"))?;
    let mut all = last_votes();
    all.insert(key(file), json!(crate::playtime::now()));
    fs::write(votes_file(), Value::Object(all).to_string())?;
    let _ = fs::remove_file(ask_file());
    crate::log::info("vote sent");
    Ok("Merci ! Ton vote compte dans NX2 Compat à la prochaine mise à jour (toutes les 2 heures).".into())
}

/// Every vote of this install is deleted from NX2 Compat, and the id is drawn again next time.
pub fn forget() -> Result<String> {
    if !id_file().exists() { return Ok("Aucun vote envoyé depuis ce PC.".into()); }
    let r = crate::net::post_json(&format!("{SERVER}/v1/forget"), &json!({ "voter": voter()? })).map_err(|e| anyhow!("Suppression impossible : {e}"))?;
    let _ = fs::remove_file(id_file());
    let _ = fs::remove_file(votes_file());
    Ok(format!("Votes effacés de NX2 Compat : {}.", r["deleted"].as_u64().unwrap_or(0)))
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn a_vote_holds_only_what_is_counted() {
        let b = body("abcdefghijklmnopqrst", Some("0100F8F0000A2000".into()), "Mario Kart World", "lichii", "457", "NVIDIA", "Windows", "good");
        let mut keys: Vec<&String> = b.as_object().unwrap().keys().collect();
        keys.sort();
        assert_eq!(keys, ["build", "fork", "game", "gpu", "name", "os", "result", "voter"]);
    }
}
