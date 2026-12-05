import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { site } from "@/content/site";
import { LocationLine } from "@/components/ui/LocationLine";
import { ComingSoon } from "@/components/ui/ComingSoon";
import { DepthGauge } from "@/components/systems/DepthGauge";
import { StackKeys } from "@/components/systems/StackKeys";
import { OutlineDiagram } from "@/components/systems/OutlineDiagram";
import { LevelControls } from "@/components/systems/LevelControls";
import { TraceRequest } from "@/components/systems/TraceRequest";

/** One page per Systems level (BRIEF.md: Descend the stack). */
export function generateStaticParams() {
  return site.systemsLevels.map((l) => ({ level: l.id }));
}

export const dynamicParams = false;

export async function generateMetadata({ params }: { params: Promise<{ level: string }> }): Promise<Metadata> {
  const { level } = await params;
  const l = site.systemsLevels.find((x) => x.id === level);
  if (!l) return {};
  return { title: `${l.name}: Systems level ${l.depth}`, description: `Level ${l.depth} · ${l.name}: ${l.description}.` };
}

export default async function LevelPage({ params }: { params: Promise<{ level: string }> }) {
  const { level } = await params;
  const levels = site.systemsLevels;
  const i = levels.findIndex((l) => l.id === level);
  if (i === -1) notFound();
  const l = levels[i];
  const prev = levels[i - 1] ?? null;
  const next = levels[i + 1] ?? null;

  return (
    <div data-section="systems" className="pt-24 lg:pt-32" data-inspect="SystemsLevel" data-source="app/systems/[level]/page.tsx">
      <StackKeys up={prev ? `/systems/${prev.id}` : "/systems"} down={next ? `/systems/${next.id}` : null}>
        <div className="wrap">
          <div className="col-full lg:col-span-2">
            <DepthGauge levels={levels} depth={l.depth} />
          </div>
          <div className="col-full mt-8 lg:col-span-6 lg:mt-0">
            <h1 className="text-page-title text-text">{l.name}</h1>
            <LocationLine id="systems" />
            <p className="mt-4 text-lead text-text-secondary">
              Level {l.depth} · {l.name}: {l.description}
            </p>

            {l.levelStatus === "coming-soon" ? (
              <>
                <div className="mt-10">
                  <OutlineDiagram level={l} next={next} />
                </div>
                <div className="mt-10">
                  <ComingSoon data={l.comingSoon} />
                </div>
              </>
            ) : null}

            {l.id === "internet" ? <TraceRequest stops={site.trace} levels={levels} /> : null}

            <LevelControls prev={prev} next={next} />
          </div>
        </div>
      </StackKeys>
    </div>
  );
}
