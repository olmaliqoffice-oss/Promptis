export class InsufficientFundsError extends Error {
  readonly code = 'INSUFFICIENT_FUNDS';
  constructor() {
    super('Insufficient funds');
  }
}

export class HoldStateError extends Error {
  readonly code = 'HOLD_ALREADY_FINAL';
  constructor(holdId: string, status: string) {
    super(`Hold ${holdId} is already ${status}`);
  }
}

export class HoldNotFoundError extends Error {
  readonly code = 'HOLD_NOT_FOUND';
  constructor(holdId: string) {
    super(`Hold ${holdId} not found`);
  }
}
