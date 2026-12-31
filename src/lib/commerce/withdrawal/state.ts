export interface WithdrawalState {
  status: 'idle' | 'error' | 'success';
  errors?: Record<string, string>;
  message?: string;
  /** When it was received, as it is said in the confirmation. */
  at?: string;
}

export const emptyWithdrawalState: WithdrawalState = { status: 'idle' };
