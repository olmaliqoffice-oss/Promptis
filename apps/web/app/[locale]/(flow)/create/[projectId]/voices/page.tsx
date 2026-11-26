import { PlaceholderPage } from '../../../../../../components/ui/PlaceholderPage';

// Any id is valid here (the [locale] layout sets dynamicParams = false for locales only).
export const dynamicParams = true;

// Skeleton — owned by the wave-2 agent for this route; replace the body when building the screen.
export default function Page() {
  return <PlaceholderPage titleKey="studio.voices.title" backHref="/create" />;
}
