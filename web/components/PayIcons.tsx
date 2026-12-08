import type { PayMethod } from '@/lib/demo';

// Simplified inline marks for the demo. A real integration must use the official
// Apple Pay and Google Pay button assets and follow their brand rules.

function ApplePayIcon() {
  return (
    <svg viewBox="0 0 64 28" aria-hidden="true">
      <path
        fill="currentColor"
        d="M15.2 8.9c.8-1 1.3-2.2 1.1-3.5-1.1.1-2.4.8-3.2 1.7-.7.8-1.3 2.1-1.1 3.3 1.2.1 2.4-.6 3.2-1.5Zm1.1 1.8c-1.8-.1-3.2 1-4.1 1-.8 0-2.1-.9-3.5-.9-1.8 0-3.4 1-4.3 2.6-1.8 3.2-.500 7.9 1.3 10.5.9 1.3 1.9 2.7 3.3 2.6 1.3-.1 1.8-.8 3.4-.8s2 .8 3.4.8c1.4 0 2.3-1.3 3.2-2.6 1-1.5 1.4-2.9 1.4-3-.1 0-2.7-1-2.7-4.1 0-2.6 2.1-3.8 2.2-3.9-1.2-1.8-3.1-2-3.6-2.2Z"
      />
      <text x="24" y="22" fill="currentColor" fontSize="19" fontWeight="600">Pay</text>
    </svg>
  );
}

function GooglePayIcon() {
  return (
    <svg viewBox="0 0 64 28" aria-hidden="true">
      <g transform="translate(3 4) scale(.42)">
        <path fill="#4285F4" d="M45.1 24.5c0-1.6-.1-3.1-.4-4.5H24v8.5h11.8a10 10 0 0 1-4.4 6.6v5.5h7.1c4.2-3.8 6.6-9.5 6.6-16.1Z" />
        <path fill="#34A853" d="M24 46c5.9 0 10.9-2 14.5-5.4l-7.1-5.5c-2 1.3-4.5 2.1-7.4 2.1-5.7 0-10.5-3.8-12.3-9H4.4v5.7A22 22 0 0 0 24 46Z" />
        <path fill="#FBBC05" d="M11.7 28.2a13 13 0 0 1 0-8.4v-5.7H4.4a22 22 0 0 0 0 19.8l7.3-5.7Z" />
        <path fill="#EA4335" d="M24 10.8c3.2 0 6.1 1.1 8.4 3.3l6.3-6.3A21 21 0 0 0 24 2 22 22 0 0 0 4.4 14.1l7.3 5.7c1.8-5.2 6.6-9 12.3-9Z" />
      </g>
      <text x="27" y="21" fill="currentColor" fontSize="18" fontWeight="600">Pay</text>
    </svg>
  );
}

function CardIcon() {
  return (
    <svg viewBox="0 0 64 28" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2">
      <rect x="15" y="3" width="34" height="22" rx="4" />
      <path d="M15 10h34M21 19h9" />
    </svg>
  );
}

const ICONS = { apple: ApplePayIcon, google: GooglePayIcon, card: CardIcon };

export default function PayIcon({ method }: { method: PayMethod }) {
  const Icon = ICONS[method];
  return (
    <span className="payIcon">
      <Icon />
    </span>
  );
}
