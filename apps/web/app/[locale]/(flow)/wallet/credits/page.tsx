import { Suspense } from 'react';
import { CreditsScreen } from '../../../../../components/wallet/CreditsScreen';

export default function Page() {
  return (
    <Suspense>
      <CreditsScreen />
    </Suspense>
  );
}
