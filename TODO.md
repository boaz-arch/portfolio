# Waiting on Boaz

Things the site needs from you. Each one is a placeholder on the live site, or a setting that is off, until it's done.

## Content to send

- [ ] **Velhunt's stack**: the "Shipped Velhunt" commit on About has no "Added" skills yet.
- [ ] **CV**: add `Boaz_King_CV_web.pdf` (no phone number) to the project. It will be served as `/files/cv.pdf` with all metadata stripped.
- [ ] **Work: projects 1 to 5**: name, summary, stack, links, case study (problem, approach, result), and the city places for each. Angie should be one of them.
- [ ] **Work: the two experiences**: role, company, dates, what you did.
- [ ] **Work: the in-progress build log**.
- [ ] **Security write-ups**: the pentest report, Juice Shop and SSH brute-force texts.
- [ ] **Security: the CTF row in Practice**: platform, rank or rooms, link. Leave empty to hide the row.
- [ ] **Systems**: the homelab diagram and its three items (homelab, Linux servers, cloud).
- [ ] **Cities**: confirm or replace the Buccoo, Chernyshevka and Toronto labels.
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

## Once the work exists

- [ ] Link the "Founded Angie" commit on About to the Angie case study on `/work`.
