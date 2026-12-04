"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import type { ComponentProps, MouseEvent } from "react";
import { transitionTypes } from "@/lib/routes";
import { go, travelKind } from "@/lib/nav/travel";

/**
 * next/link with the right view-transition types for this navigation
 * (direction in nav order, destination theme, morph or zoom). Next 16.4
 * passes them to React.addTransitionType inside the navigation transition.
 *
 * When the place changes (another section, Home ↔ a section), a plain
 * click runs the travel sequence first (lib/nav/travel.ts) and navigates
 * when the map arrives. Modified clicks (new tab, etc.) are left alone.
 * Without JavaScript it is a plain <a>.
 */
export function TransitionLink({ href, onClick, ...rest }: ComponentProps<typeof Link> & { href: string }) {
  const pathname = usePathname();
  const router = useRouter();

  function handle(e: MouseEvent<HTMLAnchorElement>) {
    onClick?.(e);
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    if (!travelKind(pathname, href)) return;
    e.preventDefault();
    void go(router, href);
  }

  return <Link href={href} transitionTypes={transitionTypes(pathname, href)} onClick={handle} {...rest} />;
}
