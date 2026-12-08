My Provider is a separate demo Telegram bot and Mini App.

The bot has no access to ABillS, real customer accounts, bank cards, or payment
processing. All accounts and payments shown in the Mini App are test data.

Setup
-----

1. Create a bot with @BotFather using /newbot.

2. Set the bot token in the local .env file:

   TOKEN=your_bot_token

The bot reads TOKEN from .env. BOT_US is ignored. Do not send the token in chat
or commit it to a public repository.

To enable the Mini App button, optionally set DEMO_SITE_URL to the HTTPS URL
where the site is hosted (see "Website" below). Without it, the bot still starts and responds
to /start with a welcome message, but does not show a Mini App button.

Website
-------

The Mini App is a Next.js project in web/ (Node.js 20.9 or newer):

   cd web
   npm install
   npm run dev

The dev server runs at http://localhost:3000 (add ?mode=mini to see the Mini
App view). To publish, run "npm run build" and upload the contents of web/out
to the root of an HTTPS static host. The previous single-file version is kept in
web/legacy/index.html.

Run
---

Run with Python 3.9 or newer:

   python bot.py

The script checks that the bot has no webhook, then configures the menu button
and /start command. It polls Telegram until stopped with Ctrl+C. The Mini App menu button remains
configured after the process stops, but /start replies will stop.

Demo flow
---------

Open the Mini App, choose a test account, enter an amount, cancel the payment,
then repeat and confirm it. The demo balance changes only in the current page;
refreshing restores the initial data. No real transaction takes place.
