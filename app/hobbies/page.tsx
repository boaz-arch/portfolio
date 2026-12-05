import type { Metadata } from "next";
import { site } from "@/content/site";
import { LocationLine } from "@/components/ui/LocationLine";
import { HobbyList } from "@/components/hobbies/HobbyList";

export const metadata: Metadata = {
  title: "Hobbies",
  description: "Off duty: hobbies and what I've done in them, with the places on the map.",
};

/** /hobbies (BRIEF.md: Hobbies, "Off duty"; DESIGN.md: Off duty), in the Eilat split layout. */
export default function HobbiesPage() {
  return (
    <div data-section="hobbies" className="pt-24 pb-16 lg:pt-32" data-inspect="HobbiesPage" data-source="app/hobbies/page.tsx">
      <div className="wrap">
        <div className="col-text">
          <h1 className="text-page-title text-text">Hobbies</h1>
          <LocationLine id="hobbies" />
          <p className="mt-4 max-w-[60ch] text-lead text-text-secondary">
            Off duty. What I do away from the keyboard, and the places it took me. Open an achievement to see it on the map.
          </p>
          <div className="mt-8">
            <HobbyList hobbies={site.hobbies} />
          </div>
        </div>
      </div>
    </div>
  );
}
