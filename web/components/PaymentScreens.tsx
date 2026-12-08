import { money, PAY_METHODS, payMethodName, type Account, type PayMethod, type Payment } from '@/lib/demo';
import PayIcon from './PayIcons';

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="row">
      <span className="sub">{label}</span>
      <strong>{value}</strong>
    </div>
  );
}

type CheckoutProps = {
  account: Account;
  total: number;
  method: PayMethod;
  onMethodChange: (method: PayMethod) => void;
  onConfirm: () => void;
  onCancel: () => void;
};

export function CheckoutScreen({ account, total, method, onMethodChange, onConfirm, onCancel }: CheckoutProps) {
  return (
    <div className="narrow">
      <h1 tabIndex={-1}>Підтвердження оплати</h1>
      <div className="card">
        <h2>Тестова платіжна сторінка</h2>
        <Row label="Договір" value={account.id} />
        <Row label="Сума" value={money(total)} />
      </div>
      <fieldset className="card methods">
        <legend className="hidden">Спосіб оплати</legend>
        <h2 aria-hidden="true">Спосіб оплати</h2>
        {PAY_METHODS.map((item) => (
          <label key={item.id} className="method">
            <input
              type="radio"
              name="method"
              checked={method === item.id}
              onChange={() => onMethodChange(item.id)}
            />
            <PayIcon method={item.id} />
            <span>{item.name}</span>
          </label>
        ))}
      </fieldset>
      <button type="button" className="primary" onClick={onConfirm}>Підтвердити тестову оплату</button>
      <button type="button" className="ghost" onClick={onCancel}>Скасувати</button>
    </div>
  );
}

type SuccessProps = {
  account: Account;
  payment: Payment;
  onHome: () => void;
  onClose: () => void;
};

export function SuccessScreen({ account, payment, onHome, onClose }: SuccessProps) {
  return (
    <div className="narrow">
      <div className="status">✓</div>
      <h1 tabIndex={-1}>Тестову оплату зараховано</h1>
      <div className="card">
        <Row label="Договір" value={payment.id} />
        <Row label="Поповнення" value={money(payment.total)} />
        <Row label="Спосіб" value={payMethodName(payment.method)} />
        <Row label="Новий баланс" value={money(account.balance)} />
      </div>
      <button type="button" className="primary" onClick={onHome}>До рахунку</button>
      <button type="button" className="outline" onClick={onClose}>Повернутися до чату</button>
    </div>
  );
}

export function CancelledScreen({ onHome }: { onHome: () => void }) {
  return (
    <div className="narrow">
      <h1 tabIndex={-1}>Оплату скасовано</h1>
      <p>Кошти не списано. Баланс не змінився.</p>
      <button type="button" className="primary" onClick={onHome}>Повернутися до рахунку</button>
    </div>
  );
}
