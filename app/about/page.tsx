import type { Metadata } from "next";
import { site } from "@/content/site";
import { LocationLine } from "@/components/ui/LocationLine";
import { CvLink } from "@/components/ui/CvLink";
import { Certifications } from "@/components/security/Practice";
import { GitLog } from "@/components/about/GitLog";
import { HowIWork } from "@/components/about/HowIWork";

export const metadata: Metadata = {
  title: "About",
  description: "A git log of me: what I'm doing now, the milestones that got me here, how I work and what I use.",
};

/** /about (BRIEF.md: About, "git log of me"; DESIGN.md: The workbench), in the Jerusalem split layout. */
export default function AboutPage() {
  const a = site.about;
  return (
    <div data-section="about" className="pt-24 lg:pt-32" data-inspect="AboutPage" data-source="app/about/page.tsx">
      <div className="wrap">
        <div className="col-text">
          <h1 className="text-page-title text-text">About</h1>
          <LocationLine id="about" />
          {a.bio.map((b) => (
            <p key={b} className="mt-4 max-w-[60ch] text-lead text-text-secondary">
              {b}
            </p>
          ))}

          <section aria-labelledby="head-title" className="mt-10 rounded-md border border-border-strong bg-surface-1 p-6" data-inspect="Head" data-source="app/about/page.tsx">
            <p className="font-mono text-mono-annotation text-text-muted">
              <span className="text-accent">HEAD</span> → now
            </p>
            <h2 id="head-title" className="mt-2 text-headline text-text">
              Now
            </h2>
            <p className="mt-2 max-w-[60ch] text-body text-text-secondary">{a.now}</p>
            <h3 className="mt-4 text-label text-text">Open to</h3>
            <ul className="mt-2 list-disc space-y-1 pl-5 text-body text-text">
              {a.openTo.map((o) => (
                <li key={o}>{o}</li>
              ))}
            </ul>
            <p className="mt-4 text-small text-text-secondary">{a.lookingFor}</p>
          </section>

          <div className="mt-12">
            <GitLog commits={site.aboutLog} then={site.skillsThen} now={site.skillsNow} />
          </div>
        </div>
      </div>

      <section aria-labelledby="about-certs" className="section">
        <div className="wrap">
          <div className="col-text">
            <h2 id="about-certs" className="text-headline text-text">
              Certifications
            </h2>
            <div className="mt-6">
              <Certifications />
            </div>
          </div>
        </div>
      </section>

      <section aria-labelledby="about-process" className="section">
        <div className="wrap">
          <div className="col-text">
            <h2 id="about-process" className="text-headline text-text">
              {site.sections.process.title}
            </h2>
            <p className="mt-2 text-body text-text-secondary">{site.sections.process.intro}</p>
            <div className="mt-6">
              <HowIWork steps={site.process} />
            </div>
          </div>
        </div>
      </section>

      <section aria-labelledby="about-toolbox" className="section">
        <div className="wrap">
          <div className="col-text" data-inspect="Toolbox" data-source="app/about/page.tsx">
            <h2 id="about-toolbox" className="text-headline text-text">
              {site.sections.toolbox.title}
            </h2>
            <p className="mt-2 text-body text-text-secondary">{site.sections.toolbox.intro}</p>
            <div className="mt-6 grid grid-cols-[repeat(auto-fit,minmax(11rem,1fr))] gap-x-6 gap-y-6">
              {site.toolbox.map((t) => (
                <div key={t.area}>
                  <h3 className="text-label text-text">{t.area}</h3>
                  <ul className="mt-2 space-y-1 text-small text-text-secondary">
                    {t.tools.map((tool) => (
                      <li key={tool}>{tool}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section aria-labelledby="about-cv" className="section pb-16">
        <div className="wrap">
          <div className="col-text">
            <h2 id="about-cv" className="text-headline text-text">
              CV
            </h2>
            <div className="mt-4">
              <CvLink />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
