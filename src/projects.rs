// What NX2 Compat learns every day about each project (when its code and its builds last changed,
// native ports per game), and the switch2e directory, which lists projects per game from what their
// developers say. Both are read when needed and kept for a few hours.

use crate::net::get_json_cached;
use serde_json::{json, Value};

const PROJECTS: &str = "https://raw.githubusercontent.com/tom-tour/forkbay-compat/main/data/projects.json";
const SWITCH2E: &str = "https://switch2e.com/directory.json";
const FRESH_SECS: u64 = 6 * 3600;

fn projects() -> Vec<Value> {
    get_json_cached(PROJECTS, FRESH_SECS).ok().and_then(|d| d["projects"].as_array().cloned()).unwrap_or_default()
}

fn norm(u: &str) -> String {
    u.to_lowercase().trim_end_matches('/').trim_end_matches(".git").to_string()
}

/// The addresses a project answers to: its repository, and where it moved.
fn addresses(p: &Value) -> Vec<String> {
    let host = p["host"].as_str().unwrap_or("github");
    let base = if host == "github" { "https://github.com" } else { host };
    let mut out = vec![norm(&format!("{base}/{}", p["repo"].as_str().unwrap_or("")))];
    if let Some(m) = p["movedTo"].as_str() { out.push(norm(&format!("{base}/{m}"))); }
    if let Some(u) = p["url"].as_str() { out.push(norm(u)); }
    out
}

/// The last day the code or the builds of a project changed, "" when unknown.
fn last_change(p: &Value) -> String {
    [p["lastCommit"].as_str(), p["lastRelease"].as_str()].into_iter().flatten().max().unwrap_or("").to_string()
}

fn summary(p: &Value) -> Value {
    json!({
        "name": p["name"], "kind": p["kind"], "platforms": p["platforms"], "release": p["release"],
        "url": p["url"].as_str().map(str::to_string).unwrap_or_else(|| addresses(p)[0].clone()),
        "lastChange": last_change(p), "archived": p["archived"].as_bool().unwrap_or(false) || p["gone"].as_bool().unwrap_or(false),
    })
}

/// What NX2 Compat knows of the project at this address (any of its past addresses).
pub fn for_repo(urls: &[String]) -> Option<Value> {
    let urls: Vec<String> = urls.iter().map(|u| norm(u)).collect();
    projects().iter().find(|p| addresses(p).iter().any(|a| urls.contains(a))).map(summary)
}

/// The projects made for one game: native ports and emulators tuned for it.
pub fn for_game(id: &str) -> Vec<Value> {
    let id = id.to_uppercase();
    projects().iter().filter(|p| p["games"].as_array().is_some_and(|g| g.iter().any(|x| x.as_str() == Some(id.as_str())))).map(summary).collect()
}

/// Letters and digits only, without accents: "Pokémon Pokopia" is "pokemonpokopia".
fn fold(s: &str) -> String {
    s.to_lowercase().chars().map(|c| match c { 'é' | 'è' | 'ê' | 'ë' => 'e', 'à' | 'â' | 'ä' => 'a', 'î' | 'ï' => 'i', 'ô' | 'ö' => 'o', 'ù' | 'û' | 'ü' => 'u', 'ç' => 'c', c => c })
        .filter(|c| c.is_ascii_alphanumeric()).collect()
}

/// What switch2e lists for a game, with the projects it names. None when it does not know the game.
pub fn switch2e(name: &str) -> Option<Value> {
    let d = get_json_cached(SWITCH2E, FRESH_SECS).ok()?;
    let ours = fold(name);
    if ours.len() < 3 { return None; }
    let game = d["games"].as_array()?.iter().find(|g| {
        let theirs = fold(g["name"].as_str().unwrap_or(""));
        !theirs.is_empty() && (ours.contains(&theirs) || theirs.contains(&ours))
    })?;
    let gid = game["id"].as_str().unwrap_or("");
    let known = projects();
    let ours_of = |repo: &str| known.iter().find(|p| addresses(p).contains(&norm(repo))).map(summary);
    let mut picks: Vec<Value> = vec![];
    for id in game["recommendations"].as_array().into_iter().flatten().filter_map(|x| x.as_str()) {
        let Some(e) = d["emulators"].as_array().and_then(|l| l.iter().find(|e| e["id"].as_str() == Some(id))) else { continue };
        let repo = e["repo"].as_str().unwrap_or("");
        picks.push(json!({ "name": e["name"], "status": e["statusKey"], "platforms": e["platforms"], "url": repo, "ours": ours_of(repo) }));
    }
    for t in d["tools"].as_array().into_iter().flatten().filter(|t| t["game"].as_str() == Some(gid)) {
        let repo = t["repo"].as_str().unwrap_or("");
        picks.push(json!({ "name": t["name"], "status": t["maintenance"], "platforms": t["platforms"], "url": repo, "native": true, "ours": ours_of(repo) }));
    }
    Some(json!({
        "evidence": game["evidence"], "reviewed": d["sourceReviewed"],
        "url": format!("https://switch2e.com/games/{}/", crate::net::encode(gid)), "picks": picks,
    }))
}

const STATS: &str = "https://raw.githubusercontent.com/tom-tour/forkbay-compat/main/data/stats.json";

/// What every source's reports say about a game, counted by NX2 Compat several times a day:
/// per emulator and graphics card maker, with the range of each share. None when no source names the game.
pub fn stats(id: Option<&str>, name: &str) -> Option<Value> {
    let d = get_json_cached(STATS, 3600).ok()?;
    let games = d["games"].as_object()?;
    let ours = fold(name);
    let game = id.map(str::to_uppercase).and_then(|id| games.values().find(|g| g["ids"].as_array().is_some_and(|l| l.iter().any(|x| x.as_str() == Some(id.as_str())))))
        .or_else(|| (ours.len() >= 3).then(|| games.values().find(|g| { let t = fold(g["name"].as_str().unwrap_or("")); !t.is_empty() && (t == ours || ours.contains(&t) || t.contains(&ours)) })).flatten())?;
    let names: serde_json::Map<String, Value> = d["sources"].as_object().map(|m| m.iter().map(|(k, v)| (k.clone(), v["name"].clone())).collect()).unwrap_or_default();
    Some(json!({
        "forks": game["forks"], "sourceNames": names, "generated": d["generated"], "recentDays": d["recentDays"],
        "minReports": d["minReports"], "worksLow": d["worksLow"], "failsHigh": d["failsHigh"],
        "url": "https://tom-tour.github.io/forkbay-compat/#/stats",
    }))
}

/// One emulator's counts for a game, for this card maker when it has reports, for all cards otherwise.
fn counted(e: &Value, gpu: &str) -> Option<(Value, bool)> {
    let r = &e["recent"];
    if !gpu.is_empty() && r[gpu].is_object() { return Some((r[gpu].clone(), true)); }
    r["any"].is_object().then(|| (r["any"].clone(), false))
}

/// Every emulator counted for a game, with the addresses of its repository, so that the caller can find
/// it among its own. Sorted with the most trusted first: reliably playable, then by the low end of the range.
pub fn advice(id: Option<&str>, name: &str, gpu: &str) -> Option<Vec<Value>> {
    let st = stats(id, name)?;
    let known = projects();
    let mut list: Vec<Value> = st["forks"].as_object()?.iter().filter_map(|(fid, e)| {
        let (x, on_gpu) = counted(e, gpu)?;
        let repos = known.iter().find(|p| p["id"].as_str() == Some(fid.as_str())).map(addresses).unwrap_or_default();
        let url = repos.first().cloned().unwrap_or_default();
        Some(json!({ "id": fid, "name": e["name"], "verdict": x["verdict"], "n": x["n"], "good": x["good"], "share": x["share"], "nEff": x["nEff"], "low": x["low"], "high": x["high"], "latest": e["latest"],
                     "builds": x["builds"], "onGpu": on_gpu, "repos": repos, "url": url }))
    }).collect();
    let rank = |v: &Value| (v["verdict"] == "works", v["onGpu"].as_bool().unwrap_or(false), (v["low"].as_f64().unwrap_or(0.0) * 1000.0) as i64);
    list.sort_by_key(|v| std::cmp::Reverse(rank(v)));
    Some(list)
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn a_project_answers_to_its_old_address_and_its_host() {
        let p = json!({ "host": "https://git.eden-emu.dev", "repo": "moceure/BananaNative", "movedTo": "Wick3dPhant0m/BananaNative", "lastCommit": "2026-11-02", "lastRelease": "2026-11-28" });
        let a = addresses(&p);
        assert!(a.contains(&"https://git.eden-emu.dev/moceure/banananative".to_string()));
        assert!(a.contains(&"https://git.eden-emu.dev/wick3dphant0m/banananative".to_string()));
        assert_eq!(last_change(&p), "2026-11-28");
        assert_eq!(addresses(&json!({ "host": "github", "repo": "Frizti/Fritchii" }))[0], "https://github.com/frizti/fritchii");
    }

    #[test]
    fn game_names_match_without_accents_or_punctuation() {
        assert_eq!(fold("Pokémon Pokopia"), fold("Pokemon Pokopia"));
        assert_eq!(fold("Fire Emblem: Fortune’s Weave"), fold("Fire Emblem Fortunes Weave"));
    }
}
