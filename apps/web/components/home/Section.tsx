import type { ReactNode } from 'react';

export function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="space-y-3">
      <h2 className="text-lg font-bold tracking-tight">{title}</h2>
      <ul className="-mx-4 flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 pb-2 [scrollbar-width:none] md:mx-0 md:px-0 [&::-webkit-scrollbar]:hidden">
        {children}
      </ul>
    </section>
  );
}

export function CarouselItem({ children }: { children: ReactNode }) {
  return <li className="w-44 shrink-0 snap-start md:w-52">{children}</li>;
}
