export const CREDIT_VALUE_UZS = 100;
export const WELCOME_BONUS_CREDITS = 50;

export type Pot = 'cash' | 'bonus';
export type SpendPurpose = 'service' | 'marketplace';

export function creditsToUzs(credits: number): number {
  if (!Number.isInteger(credits) || credits < 0) {
    throw new RangeError('credits must be a non-negative integer');
  }
  return credits * CREDIT_VALUE_UZS;
}
