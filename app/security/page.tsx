import type { Metadata } from "next";
import { site } from "@/content/site";
import { LocationLine } from "@/components/ui/LocationLine";
import { CvLink } from "@/components/ui/CvLink";
import { TargetBrief } from "@/components/security/TargetBrief";
import { CompletionCard } from "@/components/security/CompletionCard";
import { Writeups } from "@/components/security/Writeups";
import { AttackCoverage } from "@/components/security/AttackCoverage";
import { Certifications, Practice } from "@/components/security/Practice";
import { RECON_COMMENT } from "@/lib/challenge/constants";

export const metadata: Metadata = {
  title: "Security",
  description: "Break in to get my CV, then read the write-ups, detection coverage, practice and certifications.",
};

/** /security (BRIEF.md: Security page): challenge, write-ups, detection coverage, practice, certifications. */
export default function SecurityPage() {
  return (
    <div data-section="security" className="pt-24 lg:pt-32" data-inspect="SecurityPage" data-source="app/security/page.tsx">
      {/* Stage 1 (Recon): an HTML comment in the page source. A fixed string, never user input. */}
      <div hidden data-challenge-comment={RECON_COMMENT} dangerouslySetInnerHTML={{ __html: `<!--${RECON_COMMENT}-->` }} />
      <div className="wrap">
        <div className="col-text">
          <p className="text-small text-text-muted">Classification: Public · Portfolio record</p>
          <h1 className="mt-2 text-page-title text-text">Security</h1>
          <LocationLine id="security" />
          <div className="mt-4">
            <CvLink label="Skip the challenge, download CV" />
          </div>
          <p className="mt-4 text-lead text-text-secondary">
            Break in to get my CV: a guided, simulated challenge that teaches six real techniques. Optional; everything below
            works without it.
          </p>
          <div className="mt-8">
            <TargetBrief />
          </div>
          <CompletionCard />
        </div>
      </div>

      <section aria-labelledby="writeups-title" className="section">
        <div className="wrap">
          <div className="col-text">
            <h2 id="writeups-title" className="text-headline text-text">
              Write-ups
            </h2>
            <Writeups items={site.writeups} />
          </div>
        </div>
      </section>

      <section aria-labelledby="coverage-title" className="section">
        <div className="wrap">
          <div className="col-text">
            <h2 id="coverage-title" className="text-headline text-text">
              Detection coverage
            </h2>
            <div className="mt-6">
              <AttackCoverage data={site.attackCoverage} />
            </div>
          </div>
        </div>
      </section>

      <section aria-labelledby="practice-title" className="section">
        <div className="wrap">
          <div className="col-text">
            <h2 id="practice-title" className="text-headline text-text">
              Practice
            </h2>
            <div className="mt-6">
              <Practice />
            </div>
          </div>
        </div>
      </section>

      {site.certifications.length ? (
      <section aria-labelledby="certs-title" className="section">
        <div className="wrap">
          <div className="col-text">
            <h2 id="certs-title" className="text-headline text-text">
              Certifications
            </h2>
            <div className="mt-6">
              <Certifications />
            </div>
          </div>
        </div>
      </section>
      ) : null}
    </div>
  );
}
