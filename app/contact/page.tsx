import type { Metadata } from "next";
import { LocationLine } from "@/components/ui/LocationLine";
import { KeyCard } from "@/components/contact/KeyCard";
import { HandshakeForm } from "@/components/contact/HandshakeForm";

export const metadata: Metadata = {
  title: "Contact",
  description: "Email, PGP and profiles, or send a message through the handshake form.",
};

/** /contact (BRIEF.md: Contact, "The handshake"; DESIGN.md: The handshake), in the Helsinki split layout. */
export default function ContactPage() {
  return (
    <div data-section="contact" className="pt-24 pb-16 lg:pt-32" data-inspect="ContactPage" data-source="app/contact/page.tsx">
      <div className="wrap">
        <div className="col-text">
          <h1 className="text-page-title text-text">Contact</h1>
          <LocationLine id="contact" />
          <p className="mt-4 max-w-[60ch] text-lead text-text-secondary">
            Email is the fastest way to reach me. Or send a message here: three short steps, and I reply within 48 hours.
          </p>
          <div className="mt-8">
            <KeyCard />
          </div>
          <div className="mt-12">
            <HandshakeForm />
          </div>
        </div>
      </div>
    </div>
  );
}
