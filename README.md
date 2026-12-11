# MoneyWise — Pocket Money & Savings Tracker

**IAIB 2026 Screening Project**

MoneyWise is a pure browser-based personal finance tracker built to help students see where their pocket money goes, track spending by category, and stay on pace toward a dated savings goal—with zero login, zero backend, and full offline support.

---

## Live Demo & Screenshots

- **Live App:** `https://kushagrashrishrimal-hue.github.io/moneywise-iaib-2026/`
- **Demo Video (2–3 min):** `[PASTE YOUR UNLISTED YOUTUBE OR GOOGLE DRIVE LINK HERE]`

### Screenshots
| Desktop View | Mobile View (375px) |
| :--- | :--- |
| `![MoneyWise Desktop Screenshot](screenshots/desktop.png)` | `![MoneyWise Mobile Screenshot](screenshots/mobile.png)` |

> **Submission Reminder:** Before submitting, test your live link in a **private / Incognito window** to confirm it opens without any login or password, and keep it live at least through **December 27, 2026**.

---

## Mandatory Features (F1–F6)

### F1 — Add Entry
- Log transactions with **Date**, **Money in / out**, **Category** (*Pocket Money, Food & Snacks, Travel, Books, Entertainment, Stationery & Supplies, Savings, Other*), **Amount (₹)**, and an optional **Note**.
- Strict client-side validation rejects blank required fields, `0` or negative amounts (including sub-paisa values below `₹0.01`), non-numeric text, and impossible calendar dates (such as Feb 30 or Apr 31) with accessible inline error messages.

### F2 — Saved History
- Displays all saved transactions **newest first** (sorted by date, then creation time) formatted in Indian Rupees (`₹`).
- Persisted in browser `localStorage` (`moneywise_entries_v1`) so refreshing or reopening the browser keeps all records.
- Includes a **Load Sample Data** button with fictional student entries for quick testing.

### F3 — Edit & Delete
- **Edit** loads any saved transaction back into the validated form so you can correct mistakes without re-entering everything.
- **Delete** removes an entry immediately, updates `localStorage`, and recalculates the dashboard, chart, progress bar, and smart alerts in real time.

### F4 — Filter & Search
- Search by keyword across **notes and categories**, filter by **category**, or filter by a **start/end date range**.
- Includes a quick **This week (last 7 days)** toggle (strictly today and the 6 days before it) and a **Reset Filters** button.

### F5 — Goal & Dashboard
- Set and save a **Target Amount (₹)** and **Target Date** in `localStorage` (`moneywise_goal_v1`) with strict validation.
- Displays **Total Received**, **Total Spent**, **Current Balance**, a **Goal Progress Bar** (capped at `99%` until `₹0` remains), and an offline **SVG Donut Chart** for **Spending by Category**.

### F6 — Smart Alerts
- **Goal Pace Alert (Date-Based):** Calculates `Math.ceil(remaining / daysRemaining)` to show how much to save per day (e.g., *"Save ₹55 a day to reach your goal in 20 days."*), and cleanly handles goal reached, target date today, past target date, and no-goal states.
- **Spending Insight Alert (Category Share):** Identifies your top expense category and its percentage of total spending, safely handling `₹0` expenses with no `NaN%` errors.

---

## Optional Extras

- **Monthly Spending Budget Bar:** Set an optional monthly spending limit (persisted in `localStorage` under `moneywise_budget_v1`). A compact progress bar tracks current-month **Money Out** expenses against your limit and shows a gentle warning if you exceed it.

---

## Project Structure

```text
moneywise/
├── index.html   # Semantic HTML5 layout, forms, dashboard, and ARIA regions
├── styles.css   # Mobile-first responsive CSS (tested down to 375px)
├── app.js       # Validation, localStorage persistence, SVG chart, F1–F6 logic
└── README.md    # Project documentation and deployment guide
```

---

## Tools & Libraries Used

- **Core Stack:** Vanilla HTML5, CSS3, and JavaScript (ES6+) — no external frameworks, bundlers, or CDN dependencies.
- **Browser APIs:** `localStorage` for client-side persistence, `Intl.NumberFormat('en-IN')` & `Intl.DateTimeFormat('en-IN')` for Indian Rupee and date formatting, and inline SVG for the category chart.
- **AI & Development Tools:** Antigravity coding agent powered by Gemini 4 Hydrogen (Medium), and GitHub MCP for repository creation and publishing.
- **Privacy & Security:** No backend, no user authentication, no API keys, no passwords, and only fictional sample data.

---

## Run Locally

1. Clone or download this repository.
2. Open `index.html` directly in any modern browser (Chrome, Edge, Firefox, Safari), **or** serve the folder locally:
   ```bash
   npx serve .
   ```
3. Click **Load Sample Data** to explore with fictional entries, or add your own.

---

## Deploy to GitHub Pages

1. Push all files (`index.html`, `styles.css`, `app.js`, `README.md`) to a **public** GitHub repository.
2. Go to **Settings → Pages** in your repository.
3. Under **Build and deployment → Source**, select **Deploy from a branch**.
4. Choose your `main` branch and `/ (root)` folder, then click **Save**.
5. Wait ~1–2 minutes for GitHub Pages to publish your site, then copy the live URL into the **Live Demo** section above.
6. **Final Verification Checklist:**
   - Open the live URL in an **Incognito / Private** browser window.
   - Verify it opens without any login prompt, works cleanly on a **375px** mobile screen, and saves entries across page refreshes.
   - Keep the repository public and the GitHub Pages site live through **December 27, 2026**.
