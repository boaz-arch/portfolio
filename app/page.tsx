import { site } from "@/content/site";
import { AboutButton, AboutFallback } from "@/components/home/AboutSite";
import { CoordsLine } from "@/components/home/CoordsLine";
import { HomeMenu } from "@/components/home/HomeMenu";
import { HomeTools } from "@/components/home/HomeTools";

/**
 * Home is the map (BRIEF.md: Home). The world map and globe live in the
 * root layout (GeoLayer); this page is the name, the coordinates line,
 * the section menu and the tools laid over it. No header, no footer.
 */
export default function HomePage() {
  const [first, ...rest] = site.name.split(" ");
  return (
    <div data-section="home" className="home flex min-h-svh flex-col">
      <div className="wrap pt-12 md:pt-16">
        <div className="col-full md:col-span-8 lg:col-span-6" data-inspect="HomeName" data-source="app/page.tsx">
          <div className="flex items-end gap-4">
            <h1 className="text-text uppercase">
              <span className="block text-[1.2rem] leading-[1.25] font-semibold tracking-[0.32em] text-text-secondary">{first}</span>{" "}
              <span className="block text-[clamp(3.5rem,2rem+8vw,5rem)] leading-[0.9] font-semibold tracking-[-0.03em] md:text-[clamp(4rem,2rem+6vw,7.5rem)]">
                {rest.join(" ")}
              </span>
            </h1>
            <div className="mb-2">
              <AboutButton />
            </div>
          </div>
          <div className="mt-4">
            <CoordsLine />
          </div>
          <p className="mt-3 max-w-[40ch] text-lead text-text-secondary">{site.tagline}.</p>
        </div>
      </div>

      <div className="wrap mt-12 flex-1">
        <div className="col-full md:col-span-5 lg:col-span-4">
          <HomeMenu />
        </div>
        <div className="col-full mt-12 md:col-span-6">
          <AboutFallback />
        </div>
      </div>

      {/* Tools stay on screen: sticky to the bottom (above the Inspect legend when it is docked), never scrolled away. */}
      <div className="home-tools wrap sticky z-20 mt-12 pt-3 pb-4 md:pb-6">
        <div className="col-full md:col-span-9">
          <HomeTools />
        </div>
      </div>
    </div>
  );
}
