import type { StackLevel } from "@/content/site";

/**
 * Outline diagrams for coming-soon levels (DESIGN.md: Coming-soon levels):
 * shapes only, no names or details. Boxes in a 600 × 240 viewBox, links
 * between box indexes, and the way-down box (null on the OS level), which
 * carries the zoom into the next level.
 */
export type Outline = { boxes: [number, number, number, number][]; links: [number, number][]; wayDown: number | null };

export const OUTLINES: Record<StackLevel, Outline> = {
  internet: {
    boxes: [[20, 96, 110, 48], [190, 24, 110, 48], [190, 168, 110, 48], [360, 96, 110, 48], [490, 96, 90, 48]],
    links: [[0, 1], [0, 2], [1, 3], [2, 3], [3, 4]],
    wayDown: 4,
  },
  edge: {
    boxes: [[20, 96, 100, 48], [160, 96, 100, 48], [300, 24, 110, 48], [300, 168, 110, 48], [460, 96, 120, 48]],
    links: [[0, 1], [1, 2], [1, 3], [2, 4], [3, 4]],
    wayDown: 4,
  },
  network: {
    boxes: [[20, 96, 90, 48], [150, 96, 100, 48], [290, 20, 120, 40], [290, 100, 120, 40], [290, 180, 120, 40], [460, 100, 120, 40]],
    links: [[0, 1], [1, 2], [1, 3], [1, 4], [3, 5]],
    wayDown: 5,
  },
  host: {
    boxes: [[20, 20, 560, 200], [44, 60, 150, 136], [224, 60, 150, 136], [404, 60, 152, 136]],
    links: [],
    wayDown: 3,
  },
  containers: {
    boxes: [[20, 20, 560, 200], [44, 56, 120, 64], [184, 56, 120, 64], [324, 56, 120, 64], [44, 140, 260, 56], [464, 56, 92, 140]],
    links: [[1, 4], [2, 4], [3, 5]],
    wayDown: 5,
  },
  os: {
    boxes: [[20, 20, 560, 56], [20, 92, 170, 56], [215, 92, 170, 56], [410, 92, 170, 56], [20, 164, 560, 56]],
    links: [[0, 1], [0, 2], [0, 3], [1, 4], [2, 4], [3, 4]],
    wayDown: null,
  },
};
