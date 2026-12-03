<img src="assets/icon.png" width="64" alt="" align="right">

# NX2 Launcher

**Launcher, updater and fork manager for Switch 2 emulators: Eglantine, Lichii, Orchid and the other Eden NX2 forks.** Formerly called Forkbay.

[![Ko-fi](https://img.shields.io/badge/Ko--fi-Support-FF5E5B?logo=ko-fi&logoColor=white)](https://ko-fi.com/tom_t)
[![License: GPL v3+](https://img.shields.io/badge/License-GPLv3+-blue.svg)](LICENSE)

One window for Switch 2 emulators on Windows and Linux: launch games, keep emulators up to date, share one data folder between them, add games to Steam and sync saves. It is a single small program, written in Rust.

**[Français](#français)**

![The games library: sort, search, then a game's settings, images and player reports](docs/screenshots/library.gif)

**Games sorted and searched, then a game opened for its own settings, its images and what the reports say of each emulator**

![The Controller page: every controller type, the controls used in NX2 Launcher, and the shortcuts](docs/screenshots/controller.gif)

**One controller setup for every emulator: Pro Controller, Joy-Cons, handheld or GameCube, plus the controls of NX2 Launcher itself and the shortcuts**

![Switching themes](docs/screenshots/themes.gif)

**Dark, light or black, with a choice of themes**

<table>
  <tr>
    <td><img src="docs/screenshots/emulators.png" alt="Emulators: install, update and roll back"></td>
    <td><img src="docs/screenshots/game-settings.png" alt="Settings for one game"></td>
  </tr>
  <tr>
    <td><img src="docs/screenshots/steam.png" alt="Adding games to Steam"></td>
    <td><img src="docs/screenshots/settings.png" alt="Themes and settings"></td>
  </tr>
</table>

## What it does

- **Guided setup:** imports what already exists on the PC, guides through keys and firmware, then installs an emulator.
- **Imports chosen one by one:** keys, firmware, saves, profiles, controllers, network, graphics, per-game settings, mods, shader cache, screenshots, virtual SD card.
- **One data folder:** every emulator uses the same saves, keys, firmware and settings.
- **Portable or installed:** data stays next to the tool, in the user folder, or in any chosen folder.
- **One emulator per game:** chosen once, and Steam follows that choice.
- **Updates:** a new emulator version is announced at startup, with its release notes first, and the previous version is kept for a rollback. Any published version of an emulator can also be installed, older ones included. The emulators' own update prompt is turned off, so that every update is checked and the previous version kept; if an emulator is replaced anyway, NX2 Launcher notices it and shows the version it now has. On Windows, downloads are also scanned with Microsoft Defender.
- **A shader cache per emulator:** a cache left by another fork can give a black screen, so each emulator keeps its own, across its updates. A button empties it if an update ever breaks the graphics.
- **Automatic copies:** saves, profile and settings are copied before playing and before an emulator changes version, with or without the cloud. They can be restored from **Settings**.
- **Other emulators:** one can be added from a GitHub repository or from a local program. On Linux, an emulator installed by a package manager (AUR, for example) is used where it is, with the same shared data.
- **Steam:** adds games to the Steam library and leaves the other shortcuts alone.
- **Controller page:** controls set once for every emulator, the way their own Controls window does it: 8 players, controller type, buttons filled in from the chosen controller, each control set by pressing it, stick deadzone and range, motion, vibration, input profiles, and a profile per game. Controls light up when pressed. NX2 Launcher reads controllers with the same SDL release as the emulators, so what it writes works in all of them. Before each game, controls set with a controller that is not plugged in move to a plugged-in one of the same model.
- **Shortcuts for every emulator:** pause, TV or handheld mode, volume, speed, screenshot, fullscreen, stop and quit, on the keyboard and as a button combination on the controller (HOME + a button). Set once in the Controller page, they work in every emulator.
- **Play time:** NX2 Launcher counts the time spent in each game and shows it with the date of the last game, in the list and in the game sheet. The list can be searched, and sorted by name, last game or play time.
- **Which emulator for each game:** under each game, a discreet row of dots, one per emulator the reports of every source count for it: green playable, orange not sure yet, grey too few reports, red does not work, with the share of good results. It is worked out for the installed build, the graphics card and the system, by the same code as [NX2 Compat](https://tom-tour.github.io/forkbay-compat/). When nothing is known about a game, it says so. A click opens the Reports tab of the game: per emulator, the share and its range, the number of reports, the hardware and the build it is based on, the last builds, and a button to install, use or add the emulator.
- **Game details:** the gear on a cover opens the game's settings and images.
- **Console and picture settings:** game language, region, handheld or TV mode, resolution, vertical sync, speed limit, graphics engine and volume, on the **Emulators** page for every game, or for one game only from its details.
- **One button to play and stop:** Play becomes Stop while the game runs, in the same place, and the game being played says so on its cover.
- **Cloud saves (optional):** syncs before and after each play session, game by game: what changed on one PC only is taken from it, and the choice comes up only for a game changed on both.
- **Languages:** English, French and Simplified Chinese, following the system language. [Adding one](locales/README.md) takes a single file.
- **Self-updates** from GitHub releases, with an About page for the license and links.
- **Themes:** a dark, light or black mode with a theme on top, gradients on or off, custom colors, and themes to import and export.
- **Full screen:** games start in full screen unless it is turned off. The tool's Steam shortcut is full screen in Big Picture and Gaming Mode, and a window on the desktop. F11 switches.
- **Controller navigation** in the tool itself, and a Steam shortcut to it.
- **An error log** that leaves out paths, names and secrets.

## Requirements

- Windows 10 or 11 (WebView2, included in current versions), or Linux with WebKitGTK 4.1.
- Keys, firmware and games dumped from a console owned by the player. **None of them are provided here, and they must never be shared or committed.**

## Getting started

1. Run the program. It is not code-signed, so Windows SmartScreen may show a warning the first time: choose **More info**, then **Run anyway**.
2. Choose where it goes: where it is now, the recommended place, or another folder. It creates a `Files` folder next to itself.
3. Follow the guided setup, and choose the folder the games (`.nup`, `.nsp`, `.xci`) are in. Nothing is moved. Games can also go in `Files/Roms`.

To build it: `cargo build --release`. On Windows, `tools/build-release.ps1` also keeps local paths out of the program, but Defender flagged builds made this way far more often. On Linux, first install `libwebkit2gtk-4.1-dev`, `libgtk-3-dev`, `libsoup-3.0-dev` and `libjavascriptcoregtk-4.1-dev`.

## Adding an emulator

Open **Emulators**, then **Add an emulator**. For a GitHub emulator, give it a name and its `owner/repo`: the tool checks that a usable release exists. Only trusted sources belong there: an emulator is a program that runs on the PC. The built-in list is in `emulators.json`.

## Cloud saves

Saves, the user profile and settings are synced. **Keys and firmware are never sent.**

| Before playing | What happens |
|---|---|
| Only the cloud changed | The local version is replaced, after a backup to `Files/Save Backups` |
| Only this PC changed | The local version is uploaded |
| Both changed | Game by game: each game takes the side where it changed. For a game changed on both sides, both dates are shown to choose from, or the launch can be cancelled. The common emulator settings keep this PC's version |

- **Sync folder:** a Google Drive for desktop, OneDrive, Dropbox or NAS folder. No API needed.
- **Google Drive API:** create a project on [console.cloud.google.com](https://console.cloud.google.com), enable the Google Drive API, set the consent screen to External and **publish it** (otherwise the sign-in expires after 7 days), then create an OAuth client of type *Desktop app* and paste its ID and secret into the **Cloud** page. The tool only asks for the `drive.file` scope, so it only sees the files it created.

On Windows, secrets are encrypted for the Windows account. On Linux, they stay in a settings file readable only by its owner.

## What goes online

There is no account, no analytics and no tracking. As with any web request, the services below can see the IP address.

- **At startup, then every hour:** the tool downloads the counts of NX2 Compat from GitHub (numbers only) and, unless **Check at startup** is turned off, looks for a new version of itself on GitHub.
- **Emulators:** it asks each emulator's source for its latest version (GitHub or `git.eden-emu.dev`), and downloads a release when asked to.
- **Only once set up:** SteamGridDB for covers, and Google Drive for cloud saves.
- **Bug reports:** the full text is shown first, and it is only sent once submitted in the browser.
- **Votes:** after a game of 10 minutes or more, the tool asks how it went. Only when answered, it sends to NX2 Compat (a Cloudflare Worker) the game, the emulator and its build, the graphics card maker (not the model), the system, the answer and a random id drawn by the tool, so that a new vote replaces the last one. The server keeps only a hash of that id, never the address. **Delete my votes from NX2 Compat** in Settings deletes them all; the question can be turned off there too.

## Antivirus warnings

The program is new and not code-signed, so an antivirus can flag it by mistake, sometimes only after it has been running for a while. This has happened with Microsoft Defender. Every release is built by GitHub Actions from this repository, and its SHA-256 checksum is shown on the release page. In doubt, build it from source. Disabling the antivirus is not the answer: the false positive can be reported to its vendor, and in an issue here.

## Uninstalling

1. On the **Steam** page, untick the games and the shortcut to the tool, then click **Apply to Steam**. On Windows, also delete `forkbay-launcher.exe` next to Steam's shortcut file (`userdata/<account>/config`).
2. **Copy the saves somewhere safe:** they are in the data folder, which is `Files/Data` unless another location was chosen.
3. Delete the program and its `Files` folder, the data folder if it is elsewhere, and its Start menu and desktop shortcuts if they were created. Games stay where they are.

## Limits

- **Linux:** emulators are launched from their AppImage, with their folders pointed at the shared data. Fritchii (Frizti's Lichii fork) and Selevet have no Linux build; Eglantine Steam Deck is Linux only.
- **Moving the folder:** on Windows, Steam shortcuts find a new drive letter on their own, through a small copy of the program kept next to Steam's shortcut file (`forkbay-launcher.exe`). After any other move, open the **Steam** page and click **Apply to Steam**.
- Emulation of these games is experimental and changes daily: a newer emulator can run a game worse. The two previous versions stay in `Files/Old Versions`, older ones are deleted.

## Credits

This tool builds on the work of the Eden, Eglantine, Lichii, Fritchii, PokeDinner, Orchid, SmileyTatsu, Selevet and Eglantine Steam Deck projects, the [Lichii report site](https://lichii.zortos.me) and the [wichforks](https://github.com/riyadhHDA/wichforks) reports (MIT) and SteamGridDB. The licenses of the bundled libraries are in [assets/THIRD-PARTY.txt](assets/THIRD-PARTY.txt) and on the About page.

Bugs in the tool go through its **Report a bug** page. Problems inside a game belong to the emulator's own project. For security problems, see [SECURITY.md](SECURITY.md). To help, see [CONTRIBUTING.md](CONTRIBUTING.md).

This is an independent project, not affiliated with or endorsed by Nintendo. Nintendo Switch is a trademark of Nintendo.

## License

GPL-3.0-or-later. See [LICENSE](LICENSE).

---

# Français

**Lanceur, outil de mise à jour et gestionnaire de forks pour les émulateurs Switch 2 : Eglantine, Lichii, Orchid et les autres forks d'Eden NX2.** S'appelait avant Forkbay.

Une seule fenêtre pour les émulateurs Switch 2 sous Windows et Linux : lancer les jeux, garder les émulateurs à jour, partager un seul dossier de données, ajouter les jeux à Steam et synchroniser les sauvegardes. C'est un seul petit programme, écrit en Rust.

Les captures d'écran sont [en haut de la page](#nx2-launcher).

## Ce que fait l'outil

- **Installation guidée :** importe ce qui existe déjà sur le PC, guide pour les clés et le firmware, puis installe un émulateur.
- **Import au choix :** clés, firmware, sauvegardes, profils, manettes, réseau, graphismes, réglages par jeu, mods, cache de shaders, captures d'écran, carte SD virtuelle.
- **Un seul dossier de données :** tous les émulateurs utilisent les mêmes sauvegardes, clés, firmware et réglages.
- **Portable ou installé :** les données restent à côté de l'outil, dans le dossier utilisateur, ou dans le dossier choisi.
- **Un émulateur par jeu :** choisi une fois, et Steam suit ce choix.
- **Mises à jour :** une nouvelle version d'émulateur est signalée au démarrage, avec d'abord ses notes de version, et la précédente est gardée pour pouvoir y revenir. N'importe quelle version publiée d'un émulateur peut aussi être installée, y compris les plus anciennes. La fenêtre de mise à jour intégrée aux émulateurs est désactivée, pour que chaque mise à jour soit vérifiée et la version précédente gardée ; si un émulateur est quand même remplacé, NX2 Launcher s'en aperçoit et affiche la version qu'il a maintenant. Sous Windows, les téléchargements sont aussi analysés avec Microsoft Defender.
- **Un cache de shaders par émulateur :** un cache laissé par un autre fork peut donner un écran noir, donc chaque émulateur garde le sien, d'une mise à jour à l'autre. Un bouton le vide si une mise à jour casse un jour les graphismes.
- **Copies automatiques :** les sauvegardes, le profil et les réglages sont copiés avant de jouer et avant qu'un émulateur change de version, avec ou sans cloud. Ils se restaurent depuis **Réglages**.
- **D'autres émulateurs :** un émulateur peut être ajouté depuis un dépôt GitHub ou depuis un programme local. Sous Linux, un émulateur installé par un gestionnaire de paquets (AUR, par exemple) est utilisé sur place, avec les mêmes données partagées.
- **Steam :** ajoute les jeux à la bibliothèque Steam sans toucher aux autres raccourcis.
- **Page Manette :** les contrôles se règlent une fois pour tous les émulateurs, comme le fait leur propre fenêtre Contrôles : 8 joueurs, type de manette, touches remplies selon la manette choisie, chaque touche réglée en appuyant dessus, zone morte et portée des sticks, gyroscope, vibrations, profils, et un profil par jeu. Les touches s'allument à l'appui. NX2 Launcher lit les manettes avec la même version de SDL que les émulateurs : ce qu'il écrit marche dans tous. Avant chaque partie, des contrôles réglés avec une manette qui n'est pas branchée passent à une manette branchée du même modèle.
- **Raccourcis pour tous les émulateurs :** pause, mode TV ou portable, volume, vitesse, capture d'écran, plein écran, arrêter et quitter, au clavier et en combinaison de boutons sur la manette (HOME + un bouton). Réglés une fois dans la page Manette, ils marchent dans tous les émulateurs.
- **Temps de jeu :** NX2 Launcher compte le temps passé dans chaque jeu et l'affiche avec la date de la dernière partie, dans la liste et dans la fiche du jeu. La liste se cherche, et se trie par nom, dernière partie ou temps de jeu.
- **Quel émulateur pour chaque jeu :** sous chaque jeu, une ligne discrète de points, un par émulateur compté dans les rapports de toutes les sources : vert jouable, orange pas encore sûr, gris trop peu de rapports, rouge ne marche pas, avec la part de bons résultats. C'est calculé pour le build installé, la carte graphique et le système, par le même code que [NX2 Compat](https://tom-tour.github.io/forkbay-compat/). Quand rien n'est connu pour un jeu, c'est indiqué. Un clic ouvre l'onglet Rapports du jeu : pour chaque émulateur, la part et sa fourchette, le nombre de rapports, le matériel et le build sur lesquels c'est fondé, les derniers builds, et un bouton pour installer, utiliser ou ajouter l'émulateur.
- **Fiche du jeu :** l'engrenage sur une jaquette ouvre les réglages et les images du jeu.
- **Réglages de console et d'image :** langue des jeux, région, mode portable ou TV, résolution, synchronisation verticale, limite de vitesse, moteur graphique et volume, dans la page **Émulateurs** pour tous les jeux, ou pour un seul jeu depuis sa fiche.
- **Un seul bouton pour jouer et arrêter :** Jouer devient Arrêter pendant la partie, au même endroit, et le jeu en cours l'indique sur sa jaquette.
- **Sauvegardes dans le cloud (facultatives) :** synchronise avant et après chaque partie, jeu par jeu : ce qui n'a changé que sur un PC est pris de ce PC, et le choix n'apparaît que pour un jeu changé des deux côtés.
- **Langues :** anglais, français et chinois simplifié, selon la langue du système. [En ajouter une](locales/README.md) demande un seul fichier.
- **Mise à jour de l'outil lui-même** depuis les versions publiées sur GitHub, avec une page À propos pour la licence et les liens.
- **Thèmes :** un mode sombre, clair ou noir avec un thème par-dessus, dégradés activables, couleurs personnalisées, et des thèmes à importer et exporter.
- **Plein écran :** les jeux démarrent en plein écran, sauf si l'option est désactivée. Le raccourci Steam de l'outil est en plein écran dans Big Picture et en mode Jeu, et en fenêtre sur le bureau. F11 passe de l'un à l'autre.
- **Navigation à la manette** dans l'outil lui-même, et un raccourci Steam vers l'outil.
- **Un journal d'erreurs** sans chemins, sans noms et sans secrets.

## Configuration requise

- Windows 10 ou 11 (WebView2, inclus dans les versions à jour), ou Linux avec WebKitGTK 4.1.
- Des clés, un firmware et des jeux extraits d'une console possédée par le joueur. **Aucun de ces fichiers n'est fourni ici, et il ne faut jamais les partager ni les ajouter à un dépôt.**

## Pour commencer

1. Lancer le programme. Il n'est pas signé : Windows SmartScreen peut afficher un avertissement la première fois. Choisir alors **Informations complémentaires**, puis **Exécuter quand même**.
2. Choisir où le ranger : là où il est, à l'endroit conseillé ou dans un autre dossier. Il crée un dossier `Files` à côté de lui.
3. Suivre l'installation guidée, et indiquer le dossier où se trouvent les jeux (`.nup`, `.nsp`, `.xci`). Rien n'est déplacé. Les jeux peuvent aussi aller dans `Files/Roms`.

Pour le compiler : `cargo build --release`. Sous Windows, `tools/build-release.ps1` évite aussi d'inclure les chemins locaux dans le programme, mais Defender a signalé bien plus souvent les versions compilées ainsi. Sous Linux, installer d'abord `libwebkit2gtk-4.1-dev`, `libgtk-3-dev`, `libsoup-3.0-dev` et `libjavascriptcoregtk-4.1-dev`.

## Ajouter un émulateur

Ouvrir **Émulateurs**, puis **Ajouter un émulateur**. Depuis GitHub, lui donner un nom et son `propriétaire/projet` : l'outil vérifie qu'une version utilisable existe. Seules des sources de confiance ont leur place ici : un émulateur est un programme qui s'exécute sur le PC. La liste fournie se trouve dans `emulators.json`.

## Sauvegardes dans le cloud

Les sauvegardes, le profil utilisateur et les réglages sont synchronisés. **Les clés et le firmware ne sont jamais envoyés.**

| Avant de jouer | Ce qui se passe |
|---|---|
| Seul le cloud a changé | La version locale est remplacée, après une copie de secours dans `Files/Save Backups` |
| Seul ce PC a changé | La version locale est envoyée |
| Les deux ont changé | Jeu par jeu : chaque jeu prend le côté où il a changé. Pour un jeu changé des deux côtés, les deux dates sont affichées pour choisir, ou le lancement peut être annulé. Les réglages communs des émulateurs gardent la version de ce PC |

- **Dossier synchronisé :** un dossier Google Drive pour ordinateur, OneDrive, Dropbox ou NAS. Aucune API nécessaire.
- **API Google Drive :** créer un projet sur [console.cloud.google.com](https://console.cloud.google.com), activer l'API Google Drive, régler l'écran de consentement sur Externe et **le publier** (sinon la connexion expire après 7 jours), puis créer un client OAuth de type *Application de bureau* et coller son identifiant et son secret dans la page **Cloud**. L'outil demande seulement l'accès `drive.file` : il ne voit que les fichiers qu'il a créés.

Sous Windows, les secrets sont chiffrés pour le compte Windows. Sous Linux, ils restent dans un fichier de réglages lisible par son seul propriétaire.

## Ce qui passe par Internet

Il n'y a ni compte, ni statistiques, ni pistage. Comme pour toute requête web, les services ci-dessous peuvent voir l'adresse IP.

- **Au démarrage, puis toutes les heures :** l'outil télécharge les comptes de NX2 Compat depuis GitHub (seulement des nombres) et, sauf si **Vérifier au démarrage** est désactivé, cherche une nouvelle version de lui-même sur GitHub.
- **Émulateurs :** il demande à la source de chaque émulateur sa dernière version (GitHub ou `git.eden-emu.dev`), et télécharge une version sur demande.
- **Seulement une fois configurés :** SteamGridDB pour les jaquettes, et Google Drive pour les sauvegardes dans le cloud.
- **Rapports de bug :** tout le texte est affiché d'abord, et il n'est envoyé qu'une fois soumis dans le navigateur.
- **Votes :** après une partie de 10 minutes ou plus, l'outil demande comment elle s'est passée. Seulement en cas de réponse, il envoie à NX2 Compat (un Worker Cloudflare) le jeu, l'émulateur et son build, la marque de la carte graphique (pas le modèle), le système, la réponse et un identifiant aléatoire tiré par l'outil, pour qu'un nouveau vote remplace le précédent. Le serveur ne garde qu'une empreinte de cet identifiant, jamais l'adresse. **Effacer mes votes de NX2 Compat** dans Réglages les supprime tous ; la question peut aussi y être désactivée.

## Alertes d'antivirus

Le programme est récent et n'est pas signé : un antivirus peut le signaler par erreur, parfois seulement après un moment d'utilisation. C'est déjà arrivé avec Microsoft Defender. Chaque version est compilée par GitHub Actions depuis ce dépôt, et sa somme de contrôle SHA-256 est affichée sur la page de la version. En cas de doute, il peut être compilé depuis les sources. Désactiver l'antivirus n'est pas la solution : la fausse alerte peut être signalée à son éditeur, et dans un ticket ici.

## Désinstaller

1. Sur la page **Steam**, décocher les jeux et le raccourci vers l'outil, puis cliquer sur **Enregistrer dans Steam**. Sous Windows, supprimer aussi `forkbay-launcher.exe`, à côté du fichier de raccourcis de Steam (`userdata/<compte>/config`).
2. **Mettre les sauvegardes en lieu sûr :** elles sont dans le dossier de données, `Files/Data` sauf si un autre emplacement a été choisi.
3. Supprimer le programme et son dossier `Files`, le dossier de données s'il est ailleurs, et ses raccourcis du menu Démarrer et du Bureau s'ils ont été créés. Les jeux restent où ils sont.

## Limites

- **Linux :** les émulateurs sont lancés depuis leur AppImage, avec leurs dossiers redirigés vers les données partagées. Fritchii (le fork Lichii de Frizti) et Selevet n'ont pas de version Linux ; Eglantine Steam Deck n'existe que sous Linux.
- **Déplacer le dossier :** sous Windows, les raccourcis Steam retrouvent seuls une nouvelle lettre de disque, grâce à une petite copie du programme gardée à côté du fichier de raccourcis de Steam (`forkbay-launcher.exe`). Après tout autre déplacement, ouvrir la page **Steam** et cliquer sur **Enregistrer dans Steam**.
- L'émulation de ces jeux est expérimentale et change chaque jour : un émulateur plus récent peut moins bien faire tourner un jeu. Les deux versions précédentes restent dans `Files/Old Versions`, les plus anciennes sont supprimées.

## Remerciements

Cet outil repose sur le travail des projets Eden, Eglantine, Lichii, Fritchii, PokeDinner, Orchid, SmileyTatsu, Selevet et Eglantine Steam Deck, du [site de rapports de Lichii](https://lichii.zortos.me) et des rapports [wichforks](https://github.com/riyadhHDA/wichforks) (MIT) et de SteamGridDB. Les licences des bibliothèques incluses sont dans [assets/THIRD-PARTY.txt](assets/THIRD-PARTY.txt) et sur la page À propos.

Les bugs de l'outil se signalent via sa page **Signaler un bug**. Les problèmes dans un jeu concernent le projet de l'émulateur. Pour les problèmes de sécurité, voir [SECURITY.md](SECURITY.md). Pour participer, voir [CONTRIBUTING.md](CONTRIBUTING.md).

Ce projet est indépendant : il n'est ni affilié à Nintendo, ni approuvé par Nintendo. Nintendo Switch est une marque de Nintendo.

## Licence

GPL-3.0-or-later. Voir [LICENSE](LICENSE).
