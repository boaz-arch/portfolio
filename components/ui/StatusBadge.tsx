import { statusText, type StatusFields } from "@/content/site";
import { HalfCircleIcon, HollowCircleIcon } from "@/components/icons";

/**
 * Status badge (DESIGN.md: Status badge). Icon + words; the words carry the
 * meaning. Shipped items get no badge. Planned items only render with the
 * dev flag on, as a dashed "Planned" badge.
 */
export function StatusBadge({ item, className = "" }: { item: StatusFields; className?: string }) {
  const text = statusText(item);
  if (!text) return null;
  const planned = item.status === "planned";
  return (
    <span
      className={`inline-flex min-h-6 items-center gap-[6px] rounded-xs border px-2 text-small text-text-secondary tabular-nums ${
        planned ? "border-dashed border-border-strong" : "border-border-strong bg-surface-1"
      } ${className}`}
    >
      {planned ? <HollowCircleIcon size={16} /> : <HalfCircleIcon size={16} className="text-accent" />}
      {text}
    </span>
  );
}
