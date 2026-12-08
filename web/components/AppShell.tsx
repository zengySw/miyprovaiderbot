import type { ReactNode } from 'react';

type Props = {
  isHome: boolean;
  onClose: () => void;
  onBack: () => void;
  children: ReactNode;
};

export default function AppShell({ isHome, onClose, onBack, children }: Props) {
  return (
    <section className="app">
      <header className="appTop">
        <button
          type="button"
          className="icon"
          onClick={isHome ? onClose : onBack}
          aria-label={isHome ? 'Закрити' : 'Назад'}
        >
          {isHome ? '×' : '‹'}
        </button>
        <b>Мій Провайдер</b>
        <span className="tag">ДЕМО</span>
      </header>
      <div className="pane">
        <p className="note" role="note">Тестовий режим. Без реальних даних і списання грошей.</p>
        {children}
      </div>
    </section>
  );
}
