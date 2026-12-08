export type Account = {
  id: string;
  plan: string;
  /** Monthly fee, used as the default amount when there is no debt. */
  sum: number;
  balance: number;
  where: string;
};

export type PayMethod = 'apple' | 'google' | 'card';

export const PAY_METHODS: { id: PayMethod; name: string }[] = [
  { id: 'apple', name: 'Apple Pay' },
  { id: 'google', name: 'Google Pay' },
  { id: 'card', name: 'Демо-картка •• 4242' },
];

export const payMethodName = (id: PayMethod) => PAY_METHODS.find((item) => item.id === id)!.name;

export type Payment = { id: string; total: number; method: PayMethod };

export const INITIAL_ACCOUNTS: Account[] = [
  { id: 'DEMO-7421', plan: 'SPEED 500', sum: 449, balance: -449, where: 'Одеса · зразок' },
  { id: 'DEMO-1836', plan: 'Кабельне ТБ', sum: 299, balance: -299, where: 'Марганець · зразок' },
];

export const QUICK_SUMS = [100, 299, 449];

const formatter = new Intl.NumberFormat('uk-UA', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

export const money = (value: number) => `${formatter.format(value)} грн`;

export const debt = (account: Account) => Math.max(0, -account.balance);

export const suggestedAmount = (account: Account) => String(debt(account) || account.sum);

/** Returns the amount if it is a valid test payment (1–10 000), otherwise null. */
export function parseAmount(input: string): number | null {
  const text = input.trim();
  if (!/^\d{1,5}([,.]\d{1,2})?$/.test(text)) return null;
  const value = Number(text.replace(',', '.'));
  return value >= 1 && value <= 10000 ? value : null;
}
