// Is this game playable with this emulator, on this player's build and hardware ? NX2 Compat counts the reports of
// every source (stats.json); the verdict is worked out in ui/js/verdict.js, the same file as on its site.
// This gives the page what it needs for that: the counts, the hardware, and which emulators the player has, at which build.
use crate::core::*;
use crate::games::*;
use anyhow::Result;
use serde_json::{json, Map, Value};

const STATS: &str = "https://raw.githubusercontent.com/tom-tour/forkbay-compat/main/data/stats.json";
pub const SITE: &str = "https://tom-tour.github.io/forkbay-compat/";
/// NX2 Compat counts every 2 hours: read again after an hour.
const FRESH_SECS: u64 = 3600;

fn norm_repo(u: &str) -> String {
    u.to_lowercase().trim_end_matches('/').trim_end_matches(".git").to_string()
}

fn repo_of(e: &crate::emu::Emu) -> String {
    if e.source == "forgejo" { norm_repo(&format!("{}/{}", e.base, e.repo)) } else { norm_repo(&format!("https://github.com/{}", e.repo)) }
}

/// The repository and the ones it was published under before.
fn repos_of(e: &crate::emu::Emu) -> Vec<String> {
    std::iter::once(repo_of(e)).chain(e.old_repos.iter().map(|r| norm_repo(&format!("https://github.com/{r}")))).collect()
}

/// Graphics card maker, named as NX2 Compat names it.
pub fn gpu_vendor() -> String {
    let name = crate::sys::gpu_name().to_lowercase();
    for (k, v) in [("nvidia", "NVIDIA"), ("geforce", "NVIDIA"), ("radeon", "AMD"), ("amd", "AMD"), ("intel", "Intel")] {
        if name.contains(k) { return v.to_string(); }
    }
    String::new()
}

pub fn os_name() -> &'static str {
    if cfg!(windows) { "Windows" } else if cfg!(target_os = "macos") { "macOS" } else { "Linux" }
}

/// The emulator of NX2 Compat each of the player's emulators is, by its repository.
fn mine(counted: &Map<String, Value>) -> Map<String, Value> {
    let mut out = Map::new();
    for e in crate::emu::list().iter().filter(|e| !e.repo.is_empty()) {
        let repos = repos_of(e);
        let Some((id, _)) = counted.iter().find(|(_, c)| c["repos"].as_array().is_some_and(|l| l.iter().any(|r| r.as_str().is_some_and(|r| repos.contains(&norm_repo(r)))))) else { continue };
        let installed = crate::emu::find_exe(&root().join(&e.name)).is_some();
        // Several of the player's emulators can be the same project: the installed one wins.
        if out.get(id).is_some_and(|v: &Value| v["installed"] == true) { continue; }
        out.insert(id.clone(), json!({ "emu": e.name, "installed": installed, "build": if installed { crate::emu::installed(&e.name) } else { String::new() } }));
    }
    out
}

/// The emulator of NX2 Compat one of the player's emulators is: (its id, its name, the installed build).
pub fn counted_as(emu: &str) -> Option<(String, String, String)> {
    let stats = crate::net::get_json_cached(STATS, FRESH_SECS).ok()?;
    let counted = stats["emulators"].as_object()?;
    let (id, m) = mine(counted).into_iter().find(|(_, m)| m["emu"] == emu && m["installed"] == true)?;
    Some((id.clone(), counted[&id]["name"].as_str().unwrap_or(&id).to_string(), m["build"].as_str().unwrap_or_default().to_string()))
}

pub fn data() -> Result<Value> {
    let stats = crate::net::get_json_cached(STATS, FRESH_SECS).unwrap_or(Value::Null);
    let counted = stats["emulators"].as_object().cloned().unwrap_or_default();
    let mine = mine(&counted);
    let games: Map<String, Value> = rom_files().into_iter().map(|f| {
        let v = json!({ "name": display_name(&f), "ids": crate::config::game_id(&f).into_iter().collect::<Vec<_>>() });
        (f, v)
    }).collect();
    // The emulators NX2 Compat counts that the player does not have yet and can add from GitHub, on this system.
    let catalogue: Vec<Value> = counted.iter().filter(|(id, c)| {
        !mine.contains_key(*id) && c["platforms"].as_array().is_some_and(|p| p.iter().any(|x| x.as_str() == Some(os_name()) || (os_name() == "Linux" && x.as_str() == Some("Steam Deck"))))
            && c["repos"][0].as_str().is_some_and(|r| r.starts_with("https://github.com/"))
    }).map(|(id, c)| json!({ "id": id, "name": c["name"], "repo": c["repos"][0] })).collect();
    Ok(json!({ "stats": stats, "hw": { "gpu": gpu_vendor(), "os": os_name() }, "mine": mine, "games": games, "catalogue": catalogue, "site": SITE }))
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn repositories_compare_without_case_or_ending() {
        assert_eq!(norm_repo("https://github.com/Zortos293/Lichii.git/"), "https://github.com/zortos293/lichii");
    }
}
