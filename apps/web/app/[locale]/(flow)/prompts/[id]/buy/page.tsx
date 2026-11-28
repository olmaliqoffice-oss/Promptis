import { PageShell } from '../../../../../../components/prompts/PageShell';
import { BuyScreen } from '../../../../../../components/prompts/BuyScreen';

export const dynamicParams = true;

export default function Page() {
  return (
    <PageShell titleKey="prompts.buy.title" backHref="/prompts">
      <BuyScreen />
    </PageShell>
  );
}
