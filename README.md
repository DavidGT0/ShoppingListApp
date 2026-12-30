# ShopLi

**A shared family shopping list, sorted by the departments in your supermarket.**

ShopLi is an Android app (in Hebrew) for households that shop together. Everyone in the family
sees the same list, changes show up for everyone within seconds, and the list is laid out in the
order you walk through the store.

<p align="center">
  <img src="docs/images/shopli_1.png" width="200" alt="List sorted by department, with the 'now in this department' card">
  <img src="docs/images/shopli_2.png" width="200" alt="List members and family invites">
  <img src="docs/images/shopli_3.png" width="200" alt="Editing departments">
  <img src="docs/images/shopli_6.png" width="200" alt="Dark mode">
</p>

> **Status:** version 1.2 is in closed testing on Google Play.

## Features

- **Shared lists:** invite family members with a short invite code. Items anyone adds appear for
  everyone, and each item shows who added it.
- **Sorted by store route:** items are put into departments automatically (produce, dairy, bakery
  and more). A "now in this department" card shows what to pick up where you are. Department
  names, icons and order can be changed per list.
- **Quick to use:** tap to mark an item as bought, delete with undo, smart suggestions while
  typing, quantities, units and notes.
- **Light and dark themes**, chosen in the app.
- **Works with poor reception:** the last loaded list stays viewable offline.
- **Share as text**, for example over WhatsApp.
- **Account control:** password reset by email, and account deletion from inside the app or on the
  web.

## Tech stack

| Part | Technology |
|---|---|
| App | React Native 0.86, React 19, Android only (`ShoppingListFront/`) |
| Server | Python, FastAPI, SQLAlchemy 2, PostgreSQL (`ShoppingListServer/`) |
| Auth | JWT bearer tokens, bcrypt password hashing |
| Email | [Resend](https://resend.com) HTTP API, for password-reset emails |
| Tests | Jest and React Test Renderer (app), pytest with SQLite (server) |

Shared lists stay in sync by polling the server every few seconds; there are no WebSockets.

## Repository layout

```
ShoppingListFront/     React Native app
  src/screens/         screens (login, my lists, list, settings, ...)
  src/components/      UI components, including AppModal (in-window pop-up sheets)
  src/services/        API client, offline cache, navigation-bar helper
  src/theme/           light and dark palettes, shared sheet styles
  android/             Android project, including a small Kotlin module for the navigation bar
  __tests__/           Jest tests
ShoppingListServer/    FastAPI server
  main.py              API routes
  sharing.py           invite codes and list members
  web_pages.py         web pages: privacy policy, password reset, account deletion
  tests/               pytest tests
tests/                 smoke test against a running server
docs/                  design documents and implementation plans
```

## Running the server

Production runs Python 3.14.

```bash
cd ShoppingListServer
python -m venv .venv
source .venv/bin/activate        # Windows: .venv\Scripts\activate
pip install -r requirements.txt
uvicorn main:app --reload
```

Configuration comes from environment variables (a local `.env` file is read too):

| Variable | Purpose |
|---|---|
| `DATABASE_URL` | SQLAlchemy database URL, e.g. `postgresql://user:pass@host/db` |
| `SECRET_KEY` | secret used to sign JWT tokens |
| `RESEND_API_KEY` | Resend API key for password-reset emails |
| `EMAIL_FROM` | sender address for those emails |
| `PUBLIC_BASE_URL` | public address of the server, used in links inside emails |

Tables are created on startup, and missing columns are added by `schema_upgrade.py`.

### Server tests

```bash
pip install -r requirements-dev.txt
pytest
```

The tests use a temporary SQLite database, so no PostgreSQL is needed.

## Running the app

Requires Node.js 22.11 or later and a working
[React Native Android environment](https://reactnative.dev/docs/set-up-your-environment).

```bash
cd ShoppingListFront
npm install
npm start            # Metro bundler
npm run android      # build and run on a device or emulator
```

The app talks to the server set in `API_BASE_URL` in `src/services/http.js`. Change it to use your
own server.

### App tests and lint

```bash
npm test
npm run lint
```

### Release builds

`cd android && ./gradlew bundleRelease` builds the Play Store bundle. The signing key is not part
of the repository; provide your own keystore and signing settings to build a release.

## Privacy

The privacy policy is served by the server at `/privacy`. Users can delete their account and all
their data from the app's settings, or on the web at `/delete-account`.
