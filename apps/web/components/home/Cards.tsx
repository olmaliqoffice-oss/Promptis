import type {
  CollectionCard,
  CreatorCard,
  PromptCard as PromptCardData,
  TemplateCard as TemplateCardData,
} from '../../data/home-placeholder';

export function Price({ credits }: { credits: number }) {
  return (
    <span className="inline-flex items-center gap-1 text-sm font-semibold text-yellow">
      <svg width="10" height="10" viewBox="0 0 12 12" aria-hidden="true">
        <path d="M6 0l6 6-6 6-6-6z" fill="#FFD50A" />
      </svg>
      {credits}
    </span>
  );
}

function Cover({ gradient, className = 'aspect-[4/5]' }: { gradient: string; className?: string }) {
  return <div className={`${className} w-full rounded-xl`} style={{ backgroundImage: gradient }} aria-hidden="true" />;
}

const CARD = 'block space-y-2 rounded-2xl border border-white/10 bg-white/5 p-2';

export function PromptCard({ card }: { card: PromptCardData }) {
  return (
    <article className={CARD}>
      <div className="relative">
        <Cover gradient={card.gradient} />
        {card.proven && (
          <span
            className="absolute left-2 top-2 rounded-full bg-bg/80 px-2 py-0.5 text-xs font-semibold text-mint"
            role="img"
            aria-label="Verified result"
          >
            ✅
          </span>
        )}
      </div>
      <h3 className="line-clamp-2 min-h-10 text-sm font-semibold leading-5">{card.title}</h3>
      <div className="flex items-center justify-between gap-2 px-0.5 pb-0.5">
        <span className="truncate text-xs text-fg/60">{card.author}</span>
        <Price credits={card.price} />
      </div>
    </article>
  );
}

export function TemplateCard({ card }: { card: TemplateCardData }) {
  return (
    <article className={CARD}>
      <div className="relative">
        <Cover gradient={card.gradient} className="aspect-[9/12]" />
        <span className="absolute bottom-2 right-2 rounded-md bg-bg/80 px-1.5 py-0.5 text-xs font-medium">
          {card.length}
        </span>
      </div>
      <h3 className="line-clamp-2 min-h-10 text-sm font-semibold leading-5">{card.title}</h3>
      <div className="px-0.5 pb-0.5">
        <Price credits={card.price} />
      </div>
    </article>
  );
}

export function CreatorCardView({ card }: { card: CreatorCard }) {
  return (
    <article className={`${CARD} flex flex-col items-center p-4 text-center`}>
      <div className="size-16 rounded-full" style={{ backgroundImage: card.gradient }} aria-hidden="true" />
      <h3 className="text-sm font-semibold leading-5">{card.name}</h3>
      <p className="text-xs text-fg/60">{card.handle}</p>
      <p className="text-xs text-blue">{card.prompts}</p>
    </article>
  );
}

export function CollectionCardView({ card }: { card: CollectionCard }) {
  return (
    <article className="relative aspect-[4/3] overflow-hidden rounded-2xl" style={{ backgroundImage: card.gradient }}>
      <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-bg/80 to-transparent p-3">
        <h3 className="text-sm font-bold leading-5">{card.title}</h3>
        <p className="text-xs text-fg/80">{card.count}</p>
      </div>
    </article>
  );
}
