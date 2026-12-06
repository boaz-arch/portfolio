# Waiting on Boaz

Things the site needs from you. Each one is a placeholder on the live site, or a setting that is off, until it's done.

## Content to send

- [ ] **CV**: add `Boaz_King_CV_web.pdf` (no phone number) to the project. It will be served as `/files/cv.pdf` with all metadata stripped.
- [ ] **Security write-ups**: the pentest report, Juice Shop and SSH brute-force texts.
- [ ] **Security: the CTF row in Practice**: platform, rank or rooms, link. Leave empty to hide the row.
- [ ] **Systems**: the homelab diagram and its three items (homelab, Linux servers, cloud).
- [ ] **Cities**: confirm or replace the Chernyshevka (Security) and Toronto (Systems) labels.
- [ ] **Velhunt screenshots**: the 9 from the Velhunt repo (`docs/screenshots`: home, modes, lobby, hide phase, hider match, hunter match, results, join, sign-in) into `public/images/velhunt/`. Until then the Design lens says "Screenshots coming".
- [ ] **VerseScape screenshots**: same, for its Design lens.
- [ ] **Angie: last tested date**: the date the two metrics (under 1 ms, 100%) were measured. The page says "Last tested on Samsung Galaxy S24 (Android 17)" without a date until then.
- [ ] **Support visit app: code excerpt**: you asked for the `Visit` data class. The repo I could see (ClientReceiptTracker) has `VisitEntity` on Room, with OneDrive sync and signatures, which doesn't match "local JSON storage". Tell me which code is right, or update the description.
- [ ] **Detection rule links**: the coverage grid can link T1059.001 and T1027 to the rule file on GitHub. Home-SOC-Platform has no rules file yet (only the two Python scripts).
- [ ] **Profiles**: LinkedIn, TryHackMe and HackTheBox URLs. They stay hidden until added.
- [ ] **PGP key** (optional): a fingerprint and public key file. The key card row stays hidden without one.
- [ ] **Hike GPX files** (optional): drop them in `scripts/data/routes/<hike-id>.gpx`. They stay local, are stripped of timestamps, and lose their first and last 200 m.

## Accounts and settings

- [ ] **Domain**: the real site address. `site.url` is still `https://example.com`.
- [ ] **DNS provider**: named in "How this site is served" on Systems.
- [ ] **Resend**: create an API key, verify the sending domain, then set `RESEND_API_KEY` and `CONTACT_FROM_EMAIL` in `.env.local` and on the host. Until then the contact form can't send.

## To decide

- [ ] **About diff wording**: "Then ↔ now" counts the four 2019 skills as "removed". Keep it, or reword?
- [ ] **Accessibility**: run a screen-reader test (NVDA or VoiceOver) so it can be listed under "Tested with".
