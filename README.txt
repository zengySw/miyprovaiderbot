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

3. Paste the link people should go to into .env:

   SITE_URL=https://example.com/?mode=mini
   OPEN_IN=telegram

SITE_URL is used exactly as written. For the site in web/ keep ?mode=mini at the
end, so it opens on the payment screen and not on the sample chat.

OPEN_IN chooses how the link opens:
  telegram  inside Telegram as a Mini App, HTTPS only (default). The link is
            on the button under /start and on the chat menu button.
  browser   as an ordinary link, on the button under /start only.

Without SITE_URL the bot still responds to /start, but shows no button.
Restart the bot after changing .env.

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
and /start command. It polls Telegram until stopped with Ctrl+C. The menu button
remains configured after the process stops, but /start replies will stop.

Demo flow
---------

Open the Mini App, choose a test account, enter an amount, cancel the payment,
then repeat and confirm it. The demo balance changes only in the current page;
refreshing restores the initial data. No real transaction takes place.
