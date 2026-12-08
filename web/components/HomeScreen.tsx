import { useState, type FormEvent } from 'react';
import { debt, money, parseAmount, PAY_METHODS, QUICK_SUMS, type Account } from '@/lib/demo';
import PayIcon from './PayIcons';

type Props = {
  accounts: Account[];
  selected: number;
  amount: string;
  onSelect: (index: number) => void;
  onAmountChange: (amount: string) => void;
  onSubmit: (total: number) => void;
};

export default function HomeScreen({ accounts, selected, amount, onSelect, onAmountChange, onSubmit }: Props) {
  const [error, setError] = useState('');
  const account = accounts[selected];

  function submit(event: FormEvent) {
    event.preventDefault();
    const total = parseAmount(amount);
    if (total === null) setError('Вкажіть тестову суму від 1 до 10 000 грн.');
    else onSubmit(total);
  }

  return (
    <>
      <h1 tabIndex={-1}>Оплата послуг</h1>
      <div className="columns">
        <div>
          <div className="card">
            <div className="row">
              <label htmlFor="contract" className="sub">Договір</label>
              <select
                id="contract"
                value={selected}
                onChange={(e) => {
                  setError('');
                  onSelect(Number(e.target.value));
                }}
              >
                {accounts.map((item, i) => (
                  <option key={item.id} value={i}>{item.id}</option>
                ))}
              </select>
            </div>
            <div className="row">
              <strong>{account.plan}</strong>
              <span className="sub">{account.where}</span>
            </div>
          </div>
          <div className="card balance">
            <div>Поточний баланс</div>
            <div className="number">{money(account.balance)}</div>
            <small>Рекомендовано поповнити: {money(debt(account))}</small>
          </div>
        </div>
        <form className="card" noValidate onSubmit={submit}>
          <label htmlFor="amount"><strong>Сума поповнення</strong></label>
          <div className="amount">
            <input
              id="amount"
              inputMode="decimal"
              value={amount}
              onChange={(e) => onAmountChange(e.target.value)}
              maxLength={8}
              autoComplete="off"
              aria-describedby="amountError"
            />
            <b>₴</b>
          </div>
          <div className="chips">
            {QUICK_SUMS.map((sum) => (
              <button
                key={sum}
                type="button"
                className="chip"
                aria-pressed={Number(amount) === sum}
                onClick={() => {
                  setError('');
                  onAmountChange(String(sum));
                }}
              >
                {sum} ₴
              </button>
            ))}
          </div>
          <div className="err" id="amountError" role="alert">{error}</div>
          <button className="primary" type="submit">Перейти до тестової оплати</button>
          <div className="accepted" role="img" aria-label="Apple Pay, Google Pay, картка">
            {PAY_METHODS.map((item) => (
              <PayIcon key={item.id} method={item.id} />
            ))}
          </div>
        </form>
      </div>
    </>
  );
}
