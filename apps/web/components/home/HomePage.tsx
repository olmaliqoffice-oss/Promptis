import { t, type Locale } from '@promtis/core';
import {
  newTemplates,
  nichePrompts,
  seasonalCollections,
  topCreators,
  trendingPrompts,
} from '../../data/home-placeholder';
import { CollectionCardView, CreatorCardView, PromptCard, TemplateCard } from './Cards';
import { QuickActions } from './QuickActions';
import { SearchBar } from './SearchBar';
import { CarouselItem, Section } from './Section';

// Sections do not depend on the session: the page renders fully in guest and error states.
export function HomePage({ locale }: { locale: Locale }) {
  return (
    <div className="space-y-8">
      <SearchBar locale={locale} />
      <QuickActions locale={locale} />
      <Section title={t(locale, 'home.section.niche')}>
        {nichePrompts.map((c) => (
          <CarouselItem key={c.id}>
            <PromptCard card={c} />
          </CarouselItem>
        ))}
      </Section>
      <Section title={t(locale, 'home.section.trending')}>
        {trendingPrompts.map((c) => (
          <CarouselItem key={c.id}>
            <PromptCard card={c} />
          </CarouselItem>
        ))}
      </Section>
      <Section title={t(locale, 'home.section.templates')}>
        {newTemplates.map((c) => (
          <CarouselItem key={c.id}>
            <TemplateCard card={c} />
          </CarouselItem>
        ))}
      </Section>
      <Section title={t(locale, 'home.section.creators')}>
        {topCreators.map((c) => (
          <CarouselItem key={c.id}>
            <CreatorCardView card={c} />
          </CarouselItem>
        ))}
      </Section>
      <Section title={t(locale, 'home.section.seasonal')}>
        {seasonalCollections.map((c) => (
          <CarouselItem key={c.id}>
            <CollectionCardView card={c} />
          </CarouselItem>
        ))}
      </Section>
    </div>
  );
}
