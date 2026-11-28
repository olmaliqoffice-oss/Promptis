import { Suspense } from 'react';
import { Welcome } from '../../../../components/onboarding/Welcome';

export default function Page() {
  return (
    <Suspense>
      <Welcome />
    </Suspense>
  );
}
