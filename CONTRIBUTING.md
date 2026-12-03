# Contributing

**[Français](#français)**

Pull requests are welcome. A large change is best discussed in an issue first.

## Rules

- **Never add keys, firmware, games, dumps or copyrighted artwork**, in code, tests, issues or screenshots.
- Nothing that helps get them from anywhere other than a console owned by the player.
- No image source that points at a console maker's catalogue, in the code or the documentation.
- Contributions are released under this project's license, GPL-3.0-or-later.
- Bugs inside a game belong to the emulator's own project.

## Building and testing

```bash
cargo build --release
```

On Linux, first install `libwebkit2gtk-4.1-dev`, `libgtk-3-dev`, `libsoup-3.0-dev` and `libjavascriptcoregtk-4.1-dev`.

Unit tests check the logic that needs no files or network, on both systems:

```bash
cargo test
```

The other tests run the real program on throwaway folders:

```bash
pwsh ci/run-windows.ps1 -Bin target/release/nx2-launcher.exe
```

```bash
bash ci/run-linux.sh target/release/nx2-launcher screenshots
```

## Where things are

- `ui/`: the page. `index.html` holds the layout, `style.css` the look, and `js/` one script per screen. The build puts them back into a single page inside the program.
- `src/commands.rs`: every command the page can send, by name.
- `src/sys.rs`: everything that differs between Windows and Linux. `src/net.rs`: every network call.
- `src/core.rs`: settings and paths. `src/games.rs`, `src/setup.rs`, `src/emu.rs`, `src/config.rs` and the other files: one subject each, named after it.

## Texts and languages

French is the source text, written in the code, and each French text is also its translation key. A changed text needs the matching key or pattern updated in `locales/en.json`.

To add a language, see [locales/README.md](locales/README.md). No code is needed.

---

# Français

Les pull requests sont les bienvenues. Un gros changement gagne à être discuté d'abord dans un ticket.

## Règles

- **Jamais de clés, de firmware, de jeux, de dumps ni d'images protégées**, que ce soit dans le code, les tests, les tickets ou les captures d'écran.
- Rien qui aide à les obtenir autrement que depuis une console possédée par le joueur.
- Aucune source d'images qui vise le catalogue d'un fabricant de consoles, ni dans le code ni dans la documentation.
- Les contributions sont publiées sous la licence du projet, GPL-3.0-or-later.
- Les bugs dans un jeu concernent le projet de l'émulateur.

## Compiler et tester

```bash
cargo build --release
```

Sous Linux, installer d'abord `libwebkit2gtk-4.1-dev`, `libgtk-3-dev`, `libsoup-3.0-dev` et `libjavascriptcoregtk-4.1-dev`.

Les tests unitaires vérifient la logique qui n'a besoin ni de fichiers ni du réseau, sur les deux systèmes :

```bash
cargo test
```

Les autres tests lancent le vrai programme sur des dossiers jetables :

```bash
pwsh ci/run-windows.ps1 -Bin target/release/nx2-launcher.exe
```

```bash
bash ci/run-linux.sh target/release/nx2-launcher screenshots
```

## Où trouver quoi

- `ui/` : la page. `index.html` contient la structure, `style.css` l'apparence et `js/` un script par écran. La compilation les réunit en une seule page dans le programme.
- `src/commands.rs` : toutes les commandes que la page peut envoyer, par nom.
- `src/sys.rs` : tout ce qui diffère entre Windows et Linux. `src/net.rs` : tous les appels réseau.
- `src/core.rs` : les réglages et les chemins. `src/games.rs`, `src/setup.rs`, `src/emu.rs`, `src/config.rs` et les autres fichiers : un sujet chacun, qui leur donne leur nom.

## Textes et langues

Le français est le texte source, écrit dans le code, et chaque texte français sert aussi de clé de traduction. Un texte modifié demande de mettre à jour la clé ou le motif correspondant dans `locales/en.json`.

Pour ajouter une langue, voir [locales/README.md](locales/README.md). Aucun code n'est nécessaire.
