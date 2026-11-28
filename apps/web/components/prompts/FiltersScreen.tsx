'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { useState, type ReactNode } from 'react';
import { useLocale, useT } from '../../lib/i18n';
import { href } from '../../lib/routes';
import { useApi } from '../../lib/useApi';
import { Button, Chip, Toggle } from '../ui';
import { PRICE_BANDS, SORTS, TYPES } from './types';

function Group({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-2.5">
      <h2 className="font-small-bold text-small-bold text-on-secondary-fixed">{title}</h2>
      <div className="flex flex-wrap gap-2">{children}</div>
    </section>
  );
}

/** Filtr screen: edits the same query string the Promptlar list reads, then returns to the list. */
export function FiltersScreen() {
  const t = useT();
  const locale = useLocale();
  const router = useRouter();
  const params = useSearchParams();
  const facets = useApi<{ models: string[]; niches: string[]; types: string[] }>('/prompts/facets');
  const [types, setTypes] = useState<string[]>(params.get('type')?.split(',').filter(Boolean) ?? []);
  const [model, setModel] = useState(params.get('model') ?? '');
  const [price, setPrice] = useState(params.get('price') ?? '');
  const [rating, setRating] = useState(params.get('rating') ?? '');
  const [sort, setSort] = useState(params.get('sort') ?? 'popular');
  const [proven, setProven] = useState(params.get('proven') === '1');

  const toggleType = (x: string) => setTypes((s) => (s.includes(x) ? s.filter((y) => y !== x) : [...s, x]));
  const one = (cur: string, set: (v: string) => void, v: string) => set(cur === v ? '' : v);

  function apply(reset = false) {
    const n = new URLSearchParams();
    for (const k of ['tab', 'q']) {
      const v = params.get(k);
      if (v) n.set(k, v);
    }
    if (!reset) {
      if (types.length) n.set('type', types.join(','));
      if (model) n.set('model', model);
      if (price) n.set('price', price);
      if (rating) n.set('rating', rating);
      if (sort !== 'popular') n.set('sort', sort);
      if (proven) n.set('proven', '1');
    }
    router.push(href(locale, `/prompts?${n.toString()}`));
  }

  return (
    <div className="px-margin pt-4 pb-28 flex flex-col gap-6">
      <Group title={t('prompts.filters.sort')}>
        {SORTS.map((s) => (
          <Chip key={s} selected={sort === s} onClick={() => setSort(s)}>
            {t(`prompts.sort.${s}`)}
          </Chip>
        ))}
      </Group>
      <Group title={t('prompts.filters.type')}>
        {TYPES.map((x) => (
          <Chip key={x} selected={types.includes(x)} onClick={() => toggleType(x)}>
            {t(`prompts.type.${x}`)}
          </Chip>
        ))}
      </Group>
      {facets.data && facets.data.models.length > 0 && (
        <Group title={t('prompts.filters.model')}>
          {facets.data.models.slice(0, 12).map((m) => (
            <Chip key={m} selected={model === m} onClick={() => one(model, setModel, m)}>
              {m}
            </Chip>
          ))}
        </Group>
      )}
      <Group title={t('prompts.filters.price')}>
        {PRICE_BANDS.map((b) => (
          <Chip key={b} selected={price === b} onClick={() => one(price, setPrice, b)}>
            {t(`prompts.price.${b}`)}
          </Chip>
        ))}
      </Group>
      <Group title={t('prompts.filters.rating')}>
        {['4', '4.5'].map((r) => (
          <Chip key={r} icon="star" selected={rating === r} onClick={() => one(rating, setRating, r)}>
            {r}+
          </Chip>
        ))}
      </Group>
      <Toggle checked={proven} onChange={setProven} label={t('prompts.filters.proven')} showLabel />
      <div className="fixed bottom-0 inset-x-0 p-margin bg-background/95 backdrop-blur flex gap-3">
        <Button variant="secondary" onClick={() => apply(true)}>
          {t('prompts.filters.reset')}
        </Button>
        <Button block onClick={() => apply()}>
          {t('prompts.filters.apply')}
        </Button>
      </div>
    </div>
  );
}
