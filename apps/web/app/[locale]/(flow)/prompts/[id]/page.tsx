import { PageShell } from '../../../../../components/prompts/PageShell';
import { PromptDetail } from '../../../../../components/prompts/PromptDetail';

// Any id is valid here (the [locale] layout sets dynamicParams = false for locales only).
export const dynamicParams = true;

export default function Page() {
  return (
    <PageShell titleKey="prompts.detail.title">
      <PromptDetail />
    </PageShell>
  );
}
