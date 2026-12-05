import { pageSource } from "@/lib/page-source";
import { PAGE_SOURCES, type PageSourceId } from "@/lib/page-source-ids";

/**
 * The Inspect Code layer's page source (DESIGN.md: Code layer → Page source),
 * one JSON file per route, prerendered at build from the real files.
 */
export const dynamicParams = false;

export function generateStaticParams() {
  return Object.keys(PAGE_SOURCES).map((page) => ({ page }));
}

export async function GET(_req: Request, ctx: RouteContext<"/inspect-source/[page]">) {
  const { page } = await ctx.params;
  return Response.json(pageSource(page as PageSourceId));
}
