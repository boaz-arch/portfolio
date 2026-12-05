import type { Metadata } from "next";
import { OpsConsole } from "@/components/security/OpsConsole";

export const metadata: Metadata = {
  title: "Internal ops console",
  robots: { index: false, follow: false },
};

/**
 * /ops-7f3a: the hidden "internal ops" page of the CV challenge (DESIGN.md:
 * The vault → /ops-7f3a). Static, noindex, nothing is submitted anywhere.
 * Its response carries X-Ops-Hint (next.config.ts).
 */
export default function OpsPage() {
  return (
    <div data-section="security" className="pt-24 lg:pt-32" data-inspect="OpsPage" data-source="app/ops-7f3a/page.tsx">
      <div className="wrap">
        <div className="col-full md:col-span-6 lg:col-span-4">
          <p className="text-small text-text-muted">Classification: Internal · Simulated</p>
          <h1 className="mt-2 text-page-title text-text">Internal ops console</h1>
          <OpsConsole />
        </div>
      </div>
    </div>
  );
}
