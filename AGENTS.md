# Stack
- Node.js with CommonJS modules; Express (`^4.17.1`) and body-parser (`^1.19.0`).
- Browser UI is static HTML, CSS, and JavaScript served from `public/`.
- Application data is stored as JSON in `data/db.json` through `lib/store.js`.

# Module map
- `routes/customers.js` — lists customers and records Khata settlements.
- `routes/orders.js` — lists, retrieves, places, and cancels orders.
- `routes/products.js` — lists products and active coupons.
- `routes/reports.js` — dashboard, GST reconciliation, pricing preview, and admin export endpoints.
- `lib/coupons.js` — normalizes, validates, and calculates coupon discounts; lists active coupons.
- `lib/dates.js` — formats today's date, normalizes date keys, and derives fiscal years.
- `lib/inventory.js` — finds products, checks sellable stock, reserves and releases units, and summarizes inventory.
- `lib/invoice.js` — computes invoice figures and renders printable HTML invoices.
- `lib/ledger.js` — customer lookup and balances, Khata charges/reversals, and settlements.
- `lib/orders.js` — adds, finds, cancels, and lists orders.
- `lib/pricing.js` — computes subtotals, discounts, and order totals.
- `lib/reports.js` — builds dashboard summaries and GST reconciliation results.
- `lib/store.js` — reads and writes the JSON store and appends audit entries.
- `lib/tax.js` — resolves item GST rates and splits GST into CGST and SGST.

# Commands
- Start the app: `npm start` (runs `node server.js`).
- Run tests: `node --test` (Node's built-in test runner; no test files are present today).
- `npm test` is currently a placeholder that exits with an error.

# Rules
1. Write characterization tests before changing behaviour.
2. Change only the module(s) the ticket is about.
3. Tests never read or write `data/db.json`; use in-memory data.
4. Add no dependencies.
5. Make the smallest fix that works.

# Current ticket
Invoice total and GST breakdown do not match what the customer was billed.
Allowed files: `lib/invoice.js` (`lib/tax.js` only if truly needed).
