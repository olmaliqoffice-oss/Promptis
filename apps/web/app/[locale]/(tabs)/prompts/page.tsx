import { Suspense } from 'react';
import { AppHeader } from '../../../../components/ui/AppHeader';
import { PromptsBrowser } from '../../../../components/prompts/PromptsBrowser';

export default function Page() {
  return (
    <>
      <AppHeader variant="home" />
      <Suspense>
        <PromptsBrowser />
      </Suspense>
    </>
  );
}
