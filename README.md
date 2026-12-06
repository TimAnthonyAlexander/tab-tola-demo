# Tab

Split shared expenses with your flatmates, friends or team. Add what you paid, and Tab works out who owes whom.

## Run it

Needs Node 20 or newer. No dependencies.

```
npm start    # http://localhost:3000
npm test
```

Data is kept in `data/tab.json`.

## How it works

- `src/money.js` reads and formats amounts. Money is stored as whole cents.
- `src/split.js` splits an expense between people.
- `src/balances.js` works out each person's balance and the payments that settle the group up.
- `src/store.js` saves groups and expenses.
- `src/server.js` serves the JSON API and the page in `public/`.

## API

| Method | Path | Body |
|---|---|---|
| GET | `/api/groups` | |
| POST | `/api/groups` | `{ name, members }` |
| GET | `/api/groups/:id` | |
| POST | `/api/groups/:id/expenses` | `{ description, amount, paidBy, splitBetween }` |
