import type { MetadataRoute } from "next";
import { site } from "@/content/site";
import { OPS_PATH } from "@/lib/challenge/constants";

/** robots.txt: every real page is indexable; only the challenge path is disallowed (stage 2 of the CV challenge). */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/", disallow: OPS_PATH },
    host: site.url,
  };
}
