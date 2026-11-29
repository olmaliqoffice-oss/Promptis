/** The 14 office agents (design §3). `enabled: false` = "keyin" (no data source yet). */
export interface AgentDef {
  key: string;
  name: string;
  floor: 1 | 2 | 3;
  role: string;
  enabled: boolean;
  scheduleMinutes: number;
  dailyBudgetUsd: string;
  /** actions the agent may propose (anything else the model returns is dropped) */
  allowedActions: readonly string[];
}

export const AGENT_CATALOG: readonly AgentDef[] = [
  { key: 'tahlilchi', name: 'Tahlilchi', floor: 1, role: "O'sish va mahsulot analitigi", enabled: true, scheduleMinutes: 60, dailyBudgetUsd: '0.08', allowedActions: [] },
  { key: 'tekshiruvchi', name: 'Tekshiruvchi', floor: 1, role: "Firibgarlik va suiiste'molni aniqlovchi", enabled: true, scheduleMinutes: 60, dailyBudgetUsd: '0.08', allowedActions: ['user.block'] },
  { key: 'operator', name: 'Operator', floor: 1, role: "Mijozlarni qo'llab-quvvatlash", enabled: false, scheduleMinutes: 15, dailyBudgetUsd: '0.05', allowedActions: [] },
  { key: 'qabulxona', name: 'Qabulxona', floor: 1, role: 'Onboarding va faollashtirish', enabled: false, scheduleMinutes: 1440, dailyBudgetUsd: '0.03', allowedActions: [] },
  { key: 'prompt_muhandisi', name: 'Prompt muhandisi', floor: 2, role: 'Prompt sifati va katalog muharriri', enabled: true, scheduleMinutes: 720, dailyBudgetUsd: '0.10', allowedActions: ['prompt.publish', 'prompt.reject'] },
  { key: 'montaj_nazoratchisi', name: 'Montaj nazoratchisi', floor: 2, role: 'Video render nazorati', enabled: true, scheduleMinutes: 30, dailyBudgetUsd: '0.06', allowedActions: [] },
  { key: 'moderator', name: 'Moderator', floor: 2, role: 'Kontent xavfsizligi', enabled: true, scheduleMinutes: 15, dailyBudgetUsd: '0.12', allowedActions: ['comment.hide', 'comment.approve', 'prompt.hide', 'prompt.reject', 'report.resolve'] },
  { key: 'kontent_muharriri', name: 'Kontent muharriri', floor: 2, role: 'Katalog va tahririyat strategi', enabled: false, scheduleMinutes: 1440, dailyBudgetUsd: '0.05', allowedActions: [] },
  { key: 'server_muhandisi', name: 'Server muhandisi', floor: 3, role: 'Ishonchlilik va navbat nazorati', enabled: true, scheduleMinutes: 15, dailyBudgetUsd: '0.06', allowedActions: [] },
  { key: 'kalit_qoriqchisi', name: "Kalit qo'riqchisi", floor: 3, role: 'AI provayderlar va kvota nazorati', enabled: true, scheduleMinutes: 30, dailyBudgetUsd: '0.05', allowedActions: [] },
  { key: 'buxgalter', name: 'Buxgalter', floor: 3, role: 'Moliya nazoratchisi', enabled: true, scheduleMinutes: 60, dailyBudgetUsd: '0.08', allowedActions: ['payout.approve', 'payout.reject'] },
  { key: 'marketolog', name: 'Marketolog', floor: 3, role: "O'sish va kanal strategi", enabled: false, scheduleMinutes: 1440, dailyBudgetUsd: '0.05', allowedActions: [] },
  { key: 'xodimlar_bolimi', name: "Xodimlar bo'limi", floor: 3, role: 'AI agentlar nazorati', enabled: true, scheduleMinutes: 1440, dailyBudgetUsd: '0.04', allowedActions: [] },
  { key: 'kotib', name: 'Kotib', floor: 3, role: "Asoschiga qisqa xulosa (chief of staff)", enabled: true, scheduleMinutes: 120, dailyBudgetUsd: '0.05', allowedActions: [] },
];

export const SECRETARY_KEY = 'kotib';
/** total daily agent AI spend cap (design §2: default $1/day overall) */
export const GLOBAL_DAILY_BUDGET_USD = 1;

/** Reversible (🟡) actions: may run without approval only if riskPolicy[action] === 'auto'. */
export const REVERSIBLE_ACTIONS: readonly string[] = ['comment.hide', 'prompt.hide', 'report.resolve'];
