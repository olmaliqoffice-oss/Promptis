import { FiltersScreen } from '../../../../../components/prompts/FiltersScreen';
import { PageShell } from '../../../../../components/prompts/PageShell';

export default function Page() {
  return (
    <PageShell titleKey="prompts.filters.title">
      <FiltersScreen />
    </PageShell>
  );
}
