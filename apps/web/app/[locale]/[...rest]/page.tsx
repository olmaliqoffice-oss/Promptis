import { notFound } from 'next/navigation';

// Any path no real route matched: render the localized 404 inside the locale layout.
export default function CatchAll(): never {
  notFound();
}
