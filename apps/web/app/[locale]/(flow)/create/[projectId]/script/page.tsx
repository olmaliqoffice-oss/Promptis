import { Suspense } from 'react';
import { ScriptScreen } from '../../../../../../components/studio/ScriptScreen';

export const dynamicParams = true;

export default function Page() {
  return (
    <Suspense>
      <ScriptScreen />
    </Suspense>
  );
}
