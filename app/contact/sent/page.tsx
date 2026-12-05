import type { Metadata } from "next";
import { site } from "@/content/site";
import { LocationLine } from "@/components/ui/LocationLine";
import { TransitionLink } from "@/components/nav/TransitionLink";

export const metadata: Metadata = {
  title: "Message sent",
  description: "Your message was received.",
  robots: { index: false, follow: false },
};

/** After a no-JavaScript send (DESIGN.md: The handshake → Without JavaScript). */
export default function ContactSentPage() {
  return (
    <div data-section="contact" className="pt-24 pb-16 lg:pt-32" data-inspect="ContactSent" data-source="app/contact/sent/page.tsx">
      <div className="wrap">
        <div className="col-text">
          <h1 className="text-page-title text-text">Connection established</h1>
          <LocationLine id="contact" />
          <p className="mt-4 max-w-[60ch] text-lead text-text-secondary">Message received. {site.contact.replyTime}</p>
          <p className="mt-8">
            <TransitionLink href="/" className="text-body text-text underline underline-offset-4">
              Back to the map
            </TransitionLink>
          </p>
        </div>
      </div>
    </div>
  );
}
