import { money, type Payment } from '@/lib/demo';

export default function ChatScreen({ last, onPay }: { last: Payment | null; onPay: () => void }) {
  return (
    <>
      <header className="top">
        <div className="brand" aria-hidden="true">МП</div>
        <div>
          <strong>Мій Провайдер · Демо</strong>
          <div className="mute">Приклад чату Telegram</div>
        </div>
        <span className="tag">ДЕМО</span>
      </header>
      <section className="chat">
        <div className="day">Сьогодні</div>
        <div className="bubble">
          <strong>Вітаємо!</strong>
          <p>Тут можна перевірити баланс і поповнити рахунок. Натисніть «Сплатити», щоб відкрити міні-застосунок.</p>
        </div>
        <button type="button" className="quick" onClick={onPay}>Сплатити</button>
        {last && (
          <div className="bubble paidBubble">
            <strong>Тестове поповнення зараховано</strong>
            <p>{last.id} · {money(last.total)}</p>
          </div>
        )}
      </section>
      <footer className="bar">
        <button type="button" className="quick" onClick={onPay}>Сплатити</button>
        <span>Меню тестового бота</span>
      </footer>
    </>
  );
}
