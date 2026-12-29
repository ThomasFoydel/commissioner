export const isPositiveFiniteAmount = (amount: string) =>
  amount.trim() !== '' && Number.isFinite(Number(amount)) && Number(amount) > 0
