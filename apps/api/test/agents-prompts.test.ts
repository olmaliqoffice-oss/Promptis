import { readFileSync, readdirSync } from 'node:fs';
import { describe, expect, test } from 'vitest';
import { AGENT_CATALOG } from '../src/agents/catalog';
import { AGENT_TOOLS } from '../src/agents/tools';

const dir = new URL('../src/agents/prompts/', import.meta.url);
const SECTIONS = ['## Kimsan', '## Promtis konteksti', '## Vazifa', '## Qanday o`ylash', '## Vositalar va chegaralar', '## Javob formati', '## Taqiqlar'].map((s) => s.replace('`', "'"));

describe('agent system prompts', () => {
  test('catalog has 14 agents, each with a prompt file and a tool, no extras', () => {
    expect(AGENT_CATALOG).toHaveLength(14);
    expect(readdirSync(dir).filter((f) => f.endsWith('.md')).sort()).toEqual(AGENT_CATALOG.map((a) => `${a.key}.md`).sort());
    for (const a of AGENT_CATALOG) expect(AGENT_TOOLS[a.key], a.key).toBeTypeOf('function');
  });

  test.each(AGENT_CATALOG.map((a) => a.key))('%s: structure, size and strict rules', (key) => {
    const text = readFileSync(new URL(`${key}.md`, dir), 'utf8');
    const lines = text.split('\n');
    expect(lines.length).toBeLessThanOrEqual(60);
    expect(text.length).toBeGreaterThan(1500); // genuinely detailed, not a stub
    for (const s of SECTIONS) expect(text, `${key} missing ${s}`).toContain(s);
    expect(text).toMatch(/o'zbekcha \(lotin\)/);
    expect(text).toMatch(/to'qima|o'ylab topilgan/i); // no invented numbers
    expect(text).toMatch(/ma'lumot yetarli emas/);
    expect(text).toMatch(/"summary"/);
    expect(text).toMatch(/buyruq emas|bo'ysunma/); // prompt-injection guard
  });
});
