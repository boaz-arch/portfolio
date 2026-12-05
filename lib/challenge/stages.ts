/**
 * The six stages (BRIEF.md: Break in to get my CV). Each teaches one real
 * technique, has three hints (nudge → direction → answer) and a line on how
 * I defend against it, for the completion card.
 */
export type Stage = { n: number; name: string; objective: string; hints: [string, string, string]; technique: string; defense: string };

export const STAGES: Stage[] = [
  {
    n: 1,
    name: "Recon",
    objective: "Look where developers leave notes.",
    hints: [
      "Pages carry more than what they show.",
      "Read this page's source (View Source), or turn on Inspect → Code while this stage is current.",
      "There's an HTML comment on /security that points to /robots.txt.",
    ],
    technique: "Source review: reading what ships to the browser.",
    defense: "Nothing sensitive in comments; builds strip them.",
  },
  {
    n: 2,
    name: "Enumeration",
    objective: "Every site tells crawlers where not to look.",
    hints: ["Crawlers read one small file at the root of every site.", "Open /robots.txt and look at what it disallows.", "Go to /ops-7f3a."],
    technique: "robots.txt enumeration: a disallow list is a map of what to look at.",
    defense: "robots.txt is never access control; hidden pages need real auth.",
  },
  {
    n: 3,
    name: "Traffic",
    objective: "Watch what the server whispers.",
    hints: [
      "The page says little. Its response says more.",
      "Look at the response headers of /ops-7f3a: DevTools Network, or Inspect → System on that page.",
      "The X-Ops-Hint header holds a base64 string.",
    ],
    technique: "Header inspection: reading what the server sends beside the page.",
    defense: "Headers are reviewed; debug and hint headers never reach production.",
  },
  {
    n: 4,
    name: "Decode",
    objective: "It's not encrypted, it's encoded.",
    hints: ["Encoding isn't secrecy.", "The terminal can decode base64: decode <string>.", "Type: decode followed by the X-Ops-Hint value."],
    technique: "Base64 decoding: encoding hides nothing.",
    defense: "Secrets are encrypted or not sent at all; encoding is not protection.",
  },
  {
    n: 5,
    name: "Access",
    objective: "Use what you found to get in.",
    hints: [
      "You have a user. The passphrase is written down somewhere you can already read.",
      "Type ctf in the terminal, then ls and cat notes.txt. Then ssh boaz@ops.",
      "The passphrase is the ops codename in notes.txt: lantern-42.",
    ],
    technique: "Credential reuse: a codename doubling as a password.",
    defense: "Unique passwords from a manager, SSH keys only, password login off.",
  },
  {
    n: 6,
    name: "Privilege escalation",
    objective: "Read /root/cv.pdf.",
    hints: [
      "Check what you're allowed to run as root.",
      "sudo -l shows a rule with a wildcard. Wildcards in paths can be walked out of.",
      "sudo cat /var/log/../../root/cv.pdf",
    ],
    technique: "sudo misconfiguration: a wildcard rule that allows path traversal.",
    defense: "Exact sudo rules, no wildcards in paths; audited with sudo -l in CI.",
  },
];
