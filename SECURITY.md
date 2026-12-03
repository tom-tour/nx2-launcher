# Security

**[Français](#français)**

## Reporting a vulnerability

No public issue, please. **Report a vulnerability** in this repository's **Security** tab keeps it private until it is fixed. A report needs the version, the system and the steps to reproduce it.

This project is maintained in spare time, so there is no guaranteed response time.

## What is in scope

NX2 Launcher itself: its window, updates, downloads, Steam shortcuts, cloud sync, backups and bug reports.

A problem inside an emulator belongs to that emulator's own project.

## How it works

- **Links** open in the browser, never in the NX2 Launcher window. The window cannot load anything from the web.
- **NX2 Launcher updates** are refused unless the file matches the SHA-256 checksum published by GitHub. The checksum comes from the same place as the file: it detects a damaged download, not a compromised GitHub account.
- **Emulator downloads** are checked the same way when the source publishes a checksum. Otherwise only the size is checked, and the result message says so. On Windows they are also scanned with Microsoft Defender. An emulator is a program that runs on the PC, so only trusted sources belong in the list.
- **Secrets** are encrypted for the Windows account. On Linux they stay in a settings file readable only by its owner.
- **Bug reports** remove paths, names and keys, and the full text is shown before anything is sent.
- **The program is not code-signed**, so Windows SmartScreen may show a warning the first time it runs.

---

# Français

## Signaler une faille

Pas de ticket public, merci. **Report a vulnerability**, dans l'onglet **Security** de ce dépôt, garde le signalement privé jusqu'à la correction. Il faut y indiquer la version, le système et les étapes pour reproduire la faille.

Ce projet est maintenu sur du temps libre : le délai de réponse n'est pas garanti.

## Ce qui est concerné

NX2 Launcher lui-même : sa fenêtre, ses mises à jour, ses téléchargements, les raccourcis Steam, la synchronisation cloud, les copies de sauvegarde et les rapports de bug.

Un problème dans un émulateur concerne le projet de cet émulateur.

## Comment ça fonctionne

- **Les liens** s'ouvrent dans le navigateur, jamais dans la fenêtre de NX2 Launcher. Cette fenêtre ne peut rien charger depuis le web.
- **Les mises à jour de NX2 Launcher** sont refusées si le fichier ne correspond pas à la somme de contrôle SHA-256 publiée par GitHub. Cette somme vient du même endroit que le fichier : elle détecte un téléchargement abîmé, pas un compte GitHub piraté.
- **Les téléchargements d'émulateurs** sont vérifiés de la même façon quand la source publie une somme de contrôle. Sinon, seule la taille est vérifiée, et le message de résultat l'indique. Sous Windows, ils sont aussi analysés avec Microsoft Defender. Un émulateur est un programme qui s'exécute sur le PC : seules des sources de confiance ont leur place dans la liste.
- **Les secrets** sont chiffrés pour le compte Windows. Sous Linux, ils restent dans un fichier de réglages lisible par son seul propriétaire.
- **Les rapports de bug** retirent les chemins, les noms et les clés, et tout le texte est affiché avant tout envoi.
- **Le programme n'est pas signé** : Windows SmartScreen peut afficher un avertissement au premier lancement.
