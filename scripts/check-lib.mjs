// Shared helpers for the check scripts.

/**
 * Split layout at the current width: the panel ends where the map starts, no
 * sideways scroll, and nothing in the panel overflows it (DESIGN.md: Section
 * city maps → Layout). Elements that scroll on purpose are allowed.
 */
export function splitFits(page) {
  return page.evaluate(() => {
    const panel = document.querySelector(".page-panel");
    const pr = panel.getBoundingClientRect();
    const over = [...panel.querySelectorAll("*")]
      .filter((el) => {
        const r = el.getBoundingClientRect();
        const s = getComputedStyle(el);
        if (!r.width || s.position === "fixed" || el.closest("[hidden], .sr-only")) return false;
        // Inside a container that scrolls sideways on purpose (the ATT&CK table, code panels): allowed.
        for (let a = el.parentElement; a && a !== panel; a = a.parentElement) if (/(auto|scroll)/.test(getComputedStyle(a).overflowX)) return false;
        const scrolls = /(auto|scroll|hidden)/.test(s.overflowX);
        return r.right > pr.right + 1 || (!scrolls && el.scrollWidth > el.clientWidth + 1 && el.clientWidth > 0 && s.display !== "inline");
      })
      .slice(0, 3)
      .map((el) => `${el.tagName.toLowerCase()}.${String(el.className).split(" ")[0]}`);
    const g = {
      panel: Math.round(pr.right),
      map: Math.round(document.querySelector(".geo-map").getBoundingClientRect().left),
      scroll: document.documentElement.scrollWidth - document.documentElement.clientWidth,
      over,
    };
    return { ...g, ok: Math.abs(g.panel - g.map) <= 1 && g.scroll === 0 && !over.length };
  });
}
