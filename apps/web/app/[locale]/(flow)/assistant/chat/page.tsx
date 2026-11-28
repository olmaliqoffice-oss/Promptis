import { Suspense } from 'react';
import { Chat } from '../../../../../components/assistant/Chat';

export default function Page() {
  return (
    <Suspense>
      <Chat />
    </Suspense>
  );
}
