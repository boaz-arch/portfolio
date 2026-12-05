import type { Metadata } from "next";
import { site } from "@/content/site";
import { LocationLine } from "@/components/ui/LocationLine";
import { TransitionLink } from "@/components/nav/TransitionLink";

export const metadata: Metadata = {
  title: "Message not sent",
  description: "The message couldn't be sent. Email instead.",
  robots: { index: false, follow: false },
};

/** After a no-JavaScript send that failed (DESIGN.md: The handshake → Without JavaScript). Generic: it never says why. */
export default function ContactErrorPage() {
  const email = site.contact.email;
  return (
    <div data-section="contact" className="pt-24 pb-16 lg:pt-32" data-inspect="ContactError" data-source="app/contact/error/page.tsx">
      <div className="wrap">
        <div className="col-text">
          <h1 className="text-page-title text-text">Message not sent</h1>
          <LocationLine id="contact" />
          <p className="mt-4 max-w-[60ch] text-lead text-text-secondary">
            The message couldn&apos;t be sent. Check that every field is filled in (a message of at least 20 characters), or email me
            directly at{" "}
            <a href={`mailto:${email}`} className="text-text underline underline-offset-4">
              {email}
            </a>
            .
          </p>
          <p className="mt-8">
            <TransitionLink href="/contact" className="text-body text-text underline underline-offset-4">
              Back to the contact form
            </TransitionLink>
          </p>
        </div>
      </div>
    </div>
  );
}
