/**
 * FIELD COORDINATES: where each section lives on the map.
 * ------------------------------------------------------------------
 * Edit this file by hand to move a section to a new place. There is one
 * entry per section (six in total). The map, the globe, the Home menu,
 * the description cards and the location line under each page title
 * all read from here; nothing else needs to change.
 *
 * Fields:
 *   id           Do not change. Ties the entry to its section.
 *   section      The section name shown in the menu ("Work").
 *   name         The place name ("San Juan").
 *   region       Country or region, shown after the name ("The Caribbean").
 *   lat, lon     Decimal degrees. North and east are positive, south and
 *                west are negative (Toronto is 43.65, -79.38).
 *                Tip: right-click a place in Google Maps to copy them.
 *   zoom         Optional. How close the map frames the place:
 *                9 shows a region the size of the Mediterranean,
 *                20 a small country, 30 a city. Default 9.
 *   description  One or two sentences, shown in the card on Home.
 *   route        Do not change. The page the section lives on.
 */

export type Location = {
  id: string;
  section: string;
  name: string;
  region: string;
  lat: number;
  lon: number;
  zoom?: number;
  description: string;
  route: string;
};

export const locations: Location[] = [
  {
    id: "work",
    section: "Work",
    name: "Buccoo", // [PLACEHOLDER city]
    region: "The Caribbean",
    lat: 11.167,
    lon: -60.80,
    zoom: 30,
    description: "Projects across design, development, systems and security, with a case study for each.",
    route: "/work",
  },
  {
    id: "security",
    section: "Security",
    name: "Chernyshvka", // [PLACEHOLDER city]
    region: "Russia",
    lat: 55.96,
    lon: 49.29,
    zoom: 15,
    description: "Capture-the-flag write-ups, lab work and research. Somewhere in here is a way in to my CV.",
    route: "/security",
  },
  {
    id: "systems",
    section: "Systems",
    name: "Toronto", // [PLACEHOLDER city]
    region: "Canada",
    lat: 43.65,
    lon: -79.38,
    zoom: 15,
    description: "The stack I run, from the internet edge down to the operating system, one level at a time.",
    route: "/systems",
  },
  {
    id: "about",
    section: "About",
    name: "Jerusalem",
    region: "Israel",
    lat: 31.78,
    lon: 35.22,
    zoom: 30,
    description: "Where I'm from and how I got here, written as a commit history.",
    route: "/about",
  },
  {
    id: "hobbies",
    section: "Hobbies",
    name: "Eilat",
    region: "Israel",
    lat: 29.56,
    lon: 34.95,
    zoom: 30,
    description: "Off duty: what I do when I'm not at a keyboard, and what I've done there.",
    route: "/hobbies",
  },
  {
    id: "contact",
    section: "Contact",
    name: "Helsinki", // [PLACEHOLDER location] until chosen
    region: "Finland",
    lat: 60.16,
    lon: 24.93,
    zoom: 30,
    description: "Get in touch through a three-step handshake, or copy my email and keys.",
    route: "/contact",
  },
];

/** Where Home's map rests (the view you see when the site opens). */
export const mapRest = { name: "Jerusalem", region: "Israel", lat: 31.78, lon: 35.22, zoom: 9 };

/**
 * WORK CITY: the street-level map on /work (BRIEF.md: Work as a city map).
 * ------------------------------------------------------------------
 *   name, region  Shown in the location line ("Buccoo, Tobago").
 *   lat, lon      The middle of the map.
 *   bbox          [west, south, east, north] in decimal degrees: the area
 *                 the map shows at street level. Keep it a few km across.
 *   zoom          Optional. Multiplies the fitted street-level zoom
 *                 (1 = the bbox just fills the map; 1.5 = closer).
 * After changing the bbox, re-bake the streets: node scripts/bake-city.mjs
 * Projects and experiences are placed with `cityLocation` in content/site.ts.
 */
export const workCity = {
  name: "Buccoo",
  region: "Tobago",
  lat: 11.17,
  lon: -60.815,
  bbox: [-60.85, 11.145, -60.78, 11.195] as [number, number, number, number],
  zoom: 1,
};
