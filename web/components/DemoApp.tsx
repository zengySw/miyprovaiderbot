'use client';

import Script from 'next/script';
import { useEffect, useRef, useState } from 'react';
import { INITIAL_ACCOUNTS, suggestedAmount, type PayMethod, type Payment } from '@/lib/demo';
import AppShell from './AppShell';
import ChatScreen from './ChatScreen';
import HomeScreen from './HomeScreen';
import { CancelledScreen, CheckoutScreen, SuccessScreen } from './PaymentScreens';

declare global {
  interface Window {
    Telegram?: {
      WebApp?: {
        initData: string;
        ready(): void;
        close(): void;
        expand(): void;
        isVersionAtLeast(version: string): boolean;
        setHeaderColor(color: string): void;
        requestFullscreen(): void;
      };
    };
  }
}

type Screen = 'chat' | 'home' | 'checkout' | 'success' | 'cancelled';

const isMiniApp = () => new URLSearchParams(window.location.search).get('mode') === 'mini';

type WebApp = NonNullable<NonNullable<Window['Telegram']>['WebApp']>;

function setUpTelegram(webApp: WebApp) {
  webApp.ready();
  webApp.expand();
  // Sets the colour of the status bar and Telegram buttons over the white header.
  if (webApp.isVersionAtLeast('6.9')) webApp.setHeaderColor('#ffffff');
  // Older Telegram apps have no fullscreen mode and stay expanded.
  if (webApp.isVersionAtLeast('8.0')) webApp.requestFullscreen();
}

export default function DemoApp() {
  // null until mounted: the static HTML cannot know about ?mode=mini,
  // so rendering a screen early would flash the chat inside Telegram.
  const [screen, setScreen] = useState<Screen | null>(null);
  const [accounts, setAccounts] = useState(INITIAL_ACCOUNTS);
  const [selected, setSelected] = useState(0);
  const [amount, setAmount] = useState(() => suggestedAmount(INITIAL_ACCOUNTS[0]));
  const [pending, setPending] = useState<number | null>(null);
  const [method, setMethod] = useState<PayMethod>('apple');
  const [last, setLast] = useState<Payment | null>(null);
  const navigated = useRef(false);
  const account = accounts[selected];

  useEffect(() => setScreen((current) => current ?? (isMiniApp() ? 'home' : 'chat')), []);

  useEffect(() => {
    if (!navigated.current) return;
    document.querySelector('h1')?.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }, [screen]);

  function go(next: Screen) {
    navigated.current = true;
    setScreen(next);
  }

  function openHome() {
    setAmount(suggestedAmount(account));
    go('home');
  }

  function close() {
    const webApp = window.Telegram?.WebApp;
    if (webApp?.initData) webApp.close();
    else go('chat');
  }

  function selectAccount(index: number) {
    setSelected(index);
    setAmount(suggestedAmount(accounts[index]));
  }

  function checkout(total: number) {
    setAmount(String(total));
    setPending(total);
    go('checkout');
  }

  function confirm() {
    if (pending === null) return;
    setAccounts((list) =>
      list.map((item, i) =>
        i === selected
          ? { ...item, balance: Math.round((item.balance + pending) * 100) / 100 }
          : item,
      ),
    );
    setLast({ id: account.id, total: pending, method });
    setPending(null);
    go('success');
  }

  return (
    <main className="screen">
      <Script
        src="https://telegram.org/js/telegram-web-app.js"
        onReady={() => {
          const webApp = window.Telegram?.WebApp;
          // initData is empty when the page is opened outside Telegram.
          if (!webApp?.initData) return;
          setUpTelegram(webApp);
          // Inside Telegram skip the sample chat, even if the link has no ?mode=mini.
          setScreen((current) => (current === null || current === 'chat' ? 'home' : current));
        }}
      />
      {screen === 'chat' && <ChatScreen last={last} onPay={openHome} />}
      {screen !== null && screen !== 'chat' && (
        <AppShell
          isHome={screen === 'home'}
          onClose={close}
          onBack={() => {
            setPending(null);
            go('home');
          }}
        >
          {screen === 'home' && (
            <HomeScreen
              accounts={accounts}
              selected={selected}
              amount={amount}
              onSelect={selectAccount}
              onAmountChange={setAmount}
              onSubmit={checkout}
            />
          )}
          {screen === 'checkout' && pending !== null && (
            <CheckoutScreen
              account={account}
              total={pending}
              method={method}
              onMethodChange={setMethod}
              onConfirm={confirm}
              onCancel={() => {
                setPending(null);
                go('cancelled');
              }}
            />
          )}
          {screen === 'success' && last && (
            <SuccessScreen account={account} payment={last} onHome={openHome} onClose={close} />
          )}
          {screen === 'cancelled' && <CancelledScreen onHome={openHome} />}
        </AppShell>
      )}
    </main>
  );
}
