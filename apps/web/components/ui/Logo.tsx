import { cn } from './cn';

/** Promtis sprout mark (inline SVG from the Stitch header) + optional wordmark. */
export function Logo({ withText = true, className }: { withText?: boolean; className?: string }) {
  return (
    <span className={cn('flex items-center gap-2', className)}>
      <svg className="h-7 w-7" fill="none" viewBox="0 0 28 28" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <path
          d="M14 24V14M14 14C14 11 9 10 7 12M14 14C14 10 19 9 21 11M14 14V6"
          stroke="#1F1B16"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="1.75"
        />
        <circle cx="7" cy="12" fill="#FE5A35" r="2.5" />
        <circle cx="14" cy="5" fill="#7C5CFF" r="2.5" />
        <circle cx="21" cy="11" fill="#FFD50A" r="2.5" />
        <circle cx="10" cy="8" fill="#2E8CFE" r="2" />
        <circle cx="18" cy="7" fill="#1FBF95" r="2" />
      </svg>
      {withText && <span className="font-title-md text-title-md text-on-secondary-fixed tracking-tight">Promtis</span>}
    </span>
  );
}
