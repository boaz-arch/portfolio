import type { Metadata } from "next";
import { site, visibleProjects } from "@/content/site";
import { WorkList } from "@/components/work/WorkList";
import { ExperienceList } from "@/components/work/ExperienceList";
import { LocationLine } from "@/components/ui/LocationLine";

export const metadata: Metadata = {
  title: "Work",
  description: "Projects across design, development, systems and security, with filters, lenses and case studies.",
};

export default function WorkPage() {
  return (
    <div data-section="home" className="lg:pt-32" data-inspect="WorkPage" data-source="app/work/page.tsx">
      {/* Below lg the city map is drawn into this strip (DESIGN.md: Work city map → Map placement). */}
      <div
        data-map-strip
        aria-hidden="true"
        className="mt-[var(--header-h)] h-[160px] border-b border-border-strong md:h-[200px] lg:hidden"
      />
      <div className="wrap pt-10 lg:pt-0">
        <div className="col-text">
          <h1 className="text-page-title text-text">Work</h1>
          <LocationLine id="work" />
          <p className="mt-4 text-lead text-text-secondary">
            Filters choose which projects you see. Lenses choose which side of each project you see: its design, its
            code, its systems or its security.
          </p>
          <p className="mt-3 text-small text-text-muted">
            Map data{" "}
            <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer" className="underline">
              © OpenStreetMap contributors<span className="sr-only"> (opens in a new tab)</span>
            </a>
          </p>
        </div>
        <div className="col-full mt-12 grid grid-cols-subgrid lg:col-span-8">
          <WorkList projects={visibleProjects()} />
          <ExperienceList experiences={site.experiences} />
        </div>
      </div>
    </div>
  );
}
