# How do others keep, version and back up a private notes Vault?

Researched 2026-12-02 against primary sources: the git docs, GitHub docs and Terms of Service, the git-crypt, git-remote-gcrypt and age READMEs, the Syncthing and restic docs, Apple Support, Obsidian Help, CISA and EFF. This file gathers options for the ticket [What is the minimum the notes Vault must keep?](https://github.com/jknowlesdev/career-suitcase/issues/10). It makes no recommendation; the User decides there.

Terms follow `GLOSSARY.md`. A **Vault** is a private folder of Markdown notes. **Sensitive material** covers job search details, Employer material, finances and personal details. A **Secret** is a credential.

## Summary

- **Three jobs, not one.** *Versioning* (undo, history), *sync* (same notes on several devices) and *backup* (survive loss, theft, ransomware, mistakes) are separate jobs. Both Obsidian and Syncthing say plainly that sync is not backup. Most sound setups combine one tool per job.
- **Local-only git is sound for versioning, but it is not a backup.** Git's own docs offer `git bundle create backup.bundle --all` as a full backup method, and a bundle restores with `git clone`. A repo with no remote and no off-machine copy dies with the disk.
- **The main fork in the road is who can read the data at rest.** A private GitHub repo, standard iCloud and plain Time Machine all rely on someone else's access controls or a physical disk. git-remote-gcrypt, restic, age, Syncthing's untrusted devices, iCloud with Advanced Data Protection and an encrypted Time Machine disk keep the keys with you.
- **Holding the keys moves the risk to recovery.** With every encrypted option, a lost password or key means lost data. Apple, restic and FileVault all state this in some form.
- **Git history is sticky.** Once Sensitive material is pushed to a host, removing it needs a history rewrite, and copies may persist in clones and caches.

## Threat model first

EFF's security plan asks five core questions: "What do I want to protect?", "Who do I want to protect it from?", "How bad are the consequences if I fail?", "How likely is it that I will need to protect it?", and "How much trouble am I willing to go through to try to prevent potential consequences?" [EFF SSD: Your Security Plan](https://ssd.eff.org/module/your-security-plan)

For a Vault of Sensitive material, the usual threats map onto these questions:

| Threat | What defends against it |
| --- | --- |
| Disk failure, lost or stolen laptop | An off-machine backup; full-disk encryption (FileVault) for the stolen device |
| Accidental deletion or a bad edit | Versioning: git history, Time Machine, restic snapshots |
| Ransomware, or a sync that spreads a deletion | An offline or append-only copy; versioned backups, not sync alone |
| Hosting provider staff, breach or legal request | Client-side encryption, where only you hold the key |
| Accidental publication (wrong remote, public repo) | Client-side encryption; never mixing the Vault with public repos |
| Losing your own password or key | A written recovery plan: recovery key, recovery contact, tested restore |

CISA's baseline for backups is the 3-2-1 rule: "3 copies of important files", "2 different types of storage media (like a hard drive and the cloud)", "1 copy stored off-site". It also advises "encryption and offline copies" and testing that you can restore. [CISA: Back Up Business Data](https://www.cisa.gov/back-business-data)

## 1. Local-only git, with bundle backups

- **What it is.** A git repo with no remote. It gives full history, diffs, and undo.
- **Backup method.** "Bundles are used for the 'offline' transfer of Git objects ... They can be used to create both incremental and full backups of a repository." You create one with `git bundle create backup.bundle --all`, check it with `git bundle verify`, and restore it with `git clone backup.bundle <dir>`. [git-bundle](https://git-scm.com/docs/git-bundle)
- **Caveats from the docs.** A bundle holds refs and commits only: "You will not include other local state, such as the contents of the index, working tree, the stash, per-repository configuration, hooks, etc." Git discourages `cp -r` of a live repo, because "the repository could be written to during the copy operation." [git-bundle](https://git-scm.com/docs/git-bundle)
- **Is it common and sound?** No surveyed source endorses or warns against "git with no remote" as such. The bundle docs present it as a supported backup path. It is sound *only if* the bundle (or the whole folder) is also copied off the machine, encrypted, per 3-2-1. A bundle file is plaintext, so encrypt it with age or store it inside an encrypted backup.
- **Effort and cost:** Low effort and no cost, plus whatever holds the off-site copy.

## 2. Private GitHub repo

- **Cost:** GitHub Free includes "unlimited private repositories with a limited feature set." [GitHub's plans](https://docs.github.com/en/get-started/learning-about-github/githubs-plans)
- **Who can read it.** "GitHub considers the contents of private repositories to be confidential to you." Staff may still access content without consent "for security purposes", for "automated scanning or manual review for known vulnerabilities, active malware, or other content", "to assist the repository owner with a support matter", "to maintain the integrity of the Service", or "to comply with our legal obligations". If private content is used as input to AI features, GitHub may use it to improve the service unless you opt out. [GitHub Terms of Service, Section E](https://docs.github.com/en/site-policy/github-terms/github-terms-of-service)
- **Encryption at rest.** GitHub announced in 2019 that source code on GitHub.com is "encrypted at rest, by default". [GitHub changelog, 2019-05-22](https://github.blog/changelog/2019-05-22-git-data-encryption-at-rest/) That is provider-side encryption: GitHub holds the keys, so it protects against stolen disks, not against GitHub or a legal request. No current docs.github.com page states this, so treat it as dated.
- **Removing data later is hard.** "You cannot remove sensitive data from other users' clones of your repository." After a force push, commits may still be reachable "via their SHA hashes in cached views on GitHub", and full removal may need GitHub Support. GitHub recommends a history rewrite only "for data that can't be revoked or rotated, such as personal data". [Removing sensitive data](https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/removing-sensitive-data-from-a-repository)
- **Other risks.** A mistaken visibility change, or a push to the wrong remote, publishes everything. Account compromise exposes everything, so 2FA matters.
- **Effort:** Lowest. It works with the Obsidian Git plugin on desktop.

## 3. Self-hosted git (for example Forgejo or Gitea, or a bare repo over SSH)

- **What it is.** You run the forge or the bare repo yourself, on a home server, NAS or VPS. Forgejo installs as a binary, a Docker image or third-party packages, with a separate database step. [Forgejo installation](https://forgejo.org/docs/latest/admin/installation/)
- **Trade-off.** No third-party staff access. In return, *you* own patching, uptime, disk encryption and that server's own backups. On a rented VPS, the provider can still reach the disk, unless the repo is also client-side encrypted.
- **Effort and cost:** The most effort here, ongoing. Cost runs from free (hardware you own) to a small monthly VPS fee.

## 4. Encrypted git remotes

### git-crypt (encrypts chosen files)

- It is designed for a mostly public repo with a few secret files. It "is not the best tool for encrypting most or all of the files in a repository."
- It does not encrypt "file names, commit messages, symlink targets, gitlinks, or other metadata". It also leaks when a file changes, its length, and whether two files are identical.
- It "does not support revoking access to an encrypted repository which was previously granted."
- For whole-repo encryption, the README points to git-remote-gcrypt. [git-crypt README](https://github.com/AGWA/git-crypt)
- **Fit for a Vault:** Poor. In a notes Vault, file names and commit messages are often sensitive themselves.

### git-remote-gcrypt (encrypts the whole remote)

- Its aim is "confidential, authenticated git storage". Each packfile is encrypted and stored under a hash name, and the branch manifest is encrypted and signed. My reading of the format is that history and file names are hidden; the README does not say so in those words.
- Backends: local, `rsync://`, `sftp://`, and any git URL (so a private GitHub repo can hold the ciphertext). `rclone://` is experimental.
- **Costs.** With a git URL or sftp backend, it requires "uploading the entire repository history with each push", so it suits repos that will "not ever grow very large". It "can decide to repack the remote without warning". "Every git push effectively has `--force`. Be sure to pull before pushing."
- It needs a GPG key, and you must back that key up separately. Maintained by Sean Whitton since 2016. [git-remote-gcrypt README](https://github.com/spwhitton/git-remote-gcrypt)
- **Fit for a Vault:** Good confidentiality on untrusted hosting. The costs are GPG key management, force-push semantics, and no mobile or Obsidian Git plugin support. It is also a niche tool, so fewer eyes are on it.

### age (encrypts files or archives)

- "A simple, modern and secure file encryption tool, format, and Go library". It supports native keys (post-quantum by default since v1.3.0), passphrases, SSH keys, and YubiKeys via a plugin. It does not archive directories itself: you pipe `tar` into it. It does not integrate with git. [age README](https://github.com/FiloSottile/age)
- **Fit for a Vault:** A building block. For example: `tar` the Vault, or take a `git bundle`, then `age` it, then copy the result to any cloud or drive. This is simple and well-regarded, but it is a full snapshot each time, with no deduplication.

## 5. File sync

### Syncthing

- It is peer-to-peer: "Syncthing does not upload your data to the cloud." Network traffic is "encrypted (always)", and relays "do not and can not see the data". [Syncthing FAQ](https://docs.syncthing.net/users/faq.html)
- **Not a backup.** "Syncthing is not a great backup application", because deletions propagate. [Syncthing FAQ](https://docs.syncthing.net/users/faq.html) Its file versioning "applies to changes received *from other devices*"; local edits are not archived. [Syncthing versioning](https://docs.syncthing.net/users/versioning.html)
- **Untrusted (encrypted) devices.** A device can hold encrypted contents, names and structure for an off-site copy, but this "should still be considered beta / testing only", and file sizes still leak. [Syncthing untrusted devices](https://docs.syncthing.net/users/untrusted.html)
- **Effort and cost:** Free. It needs one always-on device to be useful. There is no official iOS app; Obsidian lists it for Windows, macOS and Linux. [Obsidian: Sync your notes](https://obsidian.md/help/sync-notes)

### iCloud Drive

- **Standard protection:** iCloud Drive is encrypted "In transit & on server", and Apple holds the keys.
- **Advanced Data Protection (ADP):** iCloud Drive becomes "End-to-end" encrypted. "Apple will not have the encryption keys to help you recover it". You must set up "at least one recovery contact or recovery key" before turning ADP on. [Apple: iCloud data security overview](https://support.apple.com/en-us/102651)
- **Obsidian's view.** iCloud works between iOS and macOS. Obsidian advises keeping the vault folder downloaded, warns that iCloud on Windows can duplicate or corrupt files, and says to "Avoid syncing the same vault across multiple services". [Obsidian: Sync your notes](https://obsidian.md/help/sync-notes)
- **Effort and cost:** Lowest on Apple devices. 5 GB is free; beyond that, iCloud+ costs money. Like all sync, it is not a backup.

## 6. Encrypted backups

### restic

- It is designed for storage that is "not completely trusted". "Unencrypted content of stored files and metadata cannot be accessed without a password". It also detects tampering. It encrypts file names and trees, and uses AES-256-CTR with Poly1305-AES and scrypt key derivation.
- **What it does not protect against.** It "is not designed to protect against attackers deleting files at the storage location". A compromised host breaks the model. A leaked key means re-encrypting the whole repository. Sizes and timing leak. [restic references: threat model](https://restic.readthedocs.io/en/latest/100_references.html)
- **Fit for a Vault:** Deduplicated, versioned snapshots to almost any backend (local disk, SFTP, S3-compatible storage). It is free software; you pay only for storage, which for a notes-sized folder is small. **Lose the password and the repository is unreadable.**

### Time Machine (and FileVault)

- Time Machine "performs hourly, daily, and weekly backups", plus local snapshots kept for up to 24 hours. [Apple: Back up with Time Machine](https://support.apple.com/guide/mac-help/back-up-your-mac-with-time-machine-mh35860/mac)
- **Encryption is opt-in.** Encrypt the backup disk from Finder; on a network disk, this erases existing backups. [Apple: Encrypt Time Machine backup disks](https://support.apple.com/guide/mac-help/encrypt-time-machine-backup-disks-mh21241/mac)
- Obsidian lists Time Machine as a backup route, and recommends against keeping the vault inside the backup service's own location. [Obsidian: Back up your Obsidian files](https://obsidian.md/help/backup)
- **FileVault** protects the live disk if the Mac is stolen. "Don't forget your recovery key": lose both the password and the key, and files are "permanently lost". [Apple: FileVault](https://support.apple.com/guide/mac-help/protect-data-on-your-mac-with-filevault-mh11785/mac)
- **Effort and cost:** Very low, plus the price of a drive. A single drive kept next to the Mac is not off-site.

## 7. What Obsidian itself says

- Obsidian stores notes "locally on your device, not in the cloud". "Syncing keeps your notes updated, but it doesn't protect against data loss."
- Its listed backup routes: Time Machine or an external drive, cloud backup services, NAS, rsync, and the Obsidian Git plugin, which commits "its contents to a Git Repository". [Obsidian: Back up your Obsidian files](https://obsidian.md/help/backup)
- On mobile, the Obsidian Git plugin is "Experimental" and "very unstable". It has no SSH support, a repo size limited by memory, and possible crashes. [obsidian-git README](https://github.com/Vinzent03/obsidian-git)

## How the pieces combine

These are typical combinations that follow from the sources above, not endorsements:

- **A. Local git + encrypted backup.** Local git for history; FileVault; an encrypted Time Machine disk; plus off-site restic (or age-encrypted bundles) to cloud storage. This gives full confidentiality and meets 3-2-1. The weak spot is key and password recovery.
- **B. Local git + git-remote-gcrypt to a private host.** History and an off-site copy in one tool; the host sees only ciphertext. The costs are GPG upkeep, full-history uploads and force-push semantics.
- **C. Private GitHub repo + local backups.** The easiest setup, with good tooling. The host can technically read the data, and it falls under GitHub's access exceptions and history-removal limits.
- **D. Syncthing (or iCloud with ADP) for devices + a separate versioned backup.** Sync solves multi-device use, while the backup covers deletion and corruption.

## Comparison

| Option | Job | Who can read it at rest | Off-site? | Recovery risk | Effort | Cost |
| --- | --- | --- | --- | --- | --- | --- |
| Local-only git | Versioning | You (plus disk encryption) | No | Disk loss loses everything | Low | Free |
| `git bundle` copies | Backup | Whoever holds the file, unless encrypted | If copied | Low; restore with `git clone` | Low | Free |
| Private GitHub repo | Versioning, off-site | GitHub (provider keys; access exceptions in ToS) | Yes | Low; account recovery | Lowest | Free |
| Self-hosted git | Versioning, off-site | You, or your VPS provider | Depends | You run its backups | High, ongoing | Free to small monthly |
| git-crypt | Partial encryption | Names, messages and metadata stay visible | With a remote | Lose the key, lose the files | Medium | Free |
| git-remote-gcrypt | Encrypted remote | Only key holders | Yes | Lose the GPG key, lose the remote | Medium-high | Free plus host |
| age archives | Encrypted copies | Only key holders | If copied | Lose the key, lose the copies | Low-medium | Free plus storage |
| Syncthing | Sync | Your devices (untrusted mode is beta) | If a device is off-site | Not a backup; deletions spread | Medium | Free |
| iCloud Drive (standard) | Sync | Apple (provider keys) | Yes | Apple can help recover | Lowest | Free 5 GB, then paid |
| iCloud Drive (ADP) | Sync | Only your devices | Yes | Needs a recovery key or contact | Low | Same |
| restic | Encrypted backup | Only password holders | Yes | Lose the password, lose the backups | Medium | Free plus storage |
| Time Machine (encrypted) | Versioned backup | Disk-password holders | Only if the disk is rotated off-site | Password needed | Very low | A drive |
