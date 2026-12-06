import { useId } from "react";

/** Smaller projects on /work: name and one line, no page, no pin (DESIGN.md: More projects). */
export function MoreProjects({ items }: { items: { name: string; text: string }[] }) {
  const id = useId();
  if (!items.length) return null;
  return (
    <section aria-labelledby={id} className="col-full mt-16" data-inspect="MoreProjects" data-source="components/work/MoreProjects.tsx">
      <h2 id={id} className="text-headline text-text">
        More projects
      </h2>
      <ul className="mt-6 border-t border-border">
        {items.map((p) => (
          <li key={p.name} className="border-b border-border py-4">
            <p className="text-body text-text">{p.name}</p>
            <p className="text-small text-text-secondary">{p.text}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
