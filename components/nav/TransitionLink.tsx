"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import type { ComponentProps, MouseEvent } from "react";
import { transitionTypes } from "@/lib/routes";
import { go, travelKind } from "@/lib/nav/travel";
import { prefetchCity } from "@/lib/geo/city";

/**
 * next/link with the right view-transition types for this navigation
 * (direction in nav order, destination theme, morph or zoom). Next 16.4
 * passes them to React.addTransitionType inside the navigation transition.
 *
 * When the place changes (another section, Home ↔ a section), a plain
 * click runs the travel sequence first (lib/nav/travel.ts) and navigates
 * when the map arrives. Modified clicks (new tab, etc.) are left alone.
 * Without JavaScript it is a plain <a>. Hover or focus starts loading the
 * destination's city map, so it is there when the camera arrives.
 */
export function TransitionLink({ href, onClick, onPointerEnter, onFocus, ...rest }: ComponentProps<typeof Link> & { href: string }) {
  const pathname = usePathname();
  const router = useRouter();

  function handle(e: MouseEvent<HTMLAnchorElement>) {
    onClick?.(e);
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    if (!travelKind(pathname, href)) return;
    e.preventDefault();
    void go(router, href);
  }

  return (
    <Link
      href={href}
      transitionTypes={transitionTypes(pathname, href)}
      onClick={handle}
      onPointerEnter={(e) => {
        onPointerEnter?.(e);
        void prefetchCity(href);
      }}
      onFocus={(e) => {
        onFocus?.(e);
        void prefetchCity(href);
      }}
      {...rest}
    />
  );
}
