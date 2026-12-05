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
 *   city         The street-level map on the section's pages:
 *                  name      shown nowhere yet (the location line uses `name`)
 *                  lat, lon  the middle of the city map
 *                  bbox      [west, south, east, north]: the area shown at street
 *                            level. Keep it 2–3 km across in a big city.
 *                  zoom      optional, multiplies the fitted zoom (1.5 = closer)
 *                After changing a city, re-bake: node scripts/bake-city.mjs <id>
 */

export type City = { name: string; lat: number; lon: number; bbox: [number, number, number, number]; zoom?: number };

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
  city?: City;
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
    city: { name: "Buccoo", lat: 11.17, lon: -60.815, bbox: [-60.85, 11.145, -60.78, 11.195], zoom: 1 },
  },
  {
    id: "security",
    section: "Security",
    name: "Chernyshevka", // [PLACEHOLDER city]
    region: "Russia",
    lat: 55.96,
    lon: 49.29,
    zoom: 15,
    description: "Capture-the-flag write-ups, lab work and research. Somewhere in here is a way in to my CV.",
    route: "/security",
    city: { name: "Chernyshevka", lat: 55.96, lon: 49.29, bbox: [49.265, 55.947, 49.315, 55.973] },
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
    city: { name: "Toronto", lat: 43.65, lon: -79.38, bbox: [-79.395, 43.64, -79.365, 43.66] },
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
    city: { name: "Jerusalem", lat: 31.779, lon: 35.2225, bbox: [35.205, 31.768, 35.24, 31.79] },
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
    city: { name: "Eilat", lat: 29.5575, lon: 34.95, bbox: [34.935, 29.545, 34.965, 29.57] },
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
    city: { name: "Helsinki", lat: 60.162, lon: 24.935, bbox: [24.915, 60.152, 24.955, 60.172] },
  },
];

/** Where Home's map rests (the view you see when the site opens). */
export const mapRest = { name: "Jerusalem", region: "Israel", lat: 31.78, lon: 35.22, zoom: 9 };

/** Work's city (the Work city map adds pins to it). Edit it in the "work" entry above. */
export const workCity = { ...locations.find((l) => l.id === "work")!.city!, region: "Tobago" };
