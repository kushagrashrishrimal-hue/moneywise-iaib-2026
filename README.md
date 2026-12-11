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
| `<img width="567" height="595" alt="image" src="https://github.com/user-attachments/assets/903976bd-d82d-443b-944c-a0a823447613" />
` '<img width="1024" height="607" alt="Screenshot 2026-12-11 130118" src="https://github.com/user-attachments/assets/9b0ea352-e124-4086-8d62-2e7d53097648" />
' '<img width="1060" height="618" alt="Screenshot 2026-12-11 130104" src="https://github.com/user-attachments/assets/24a5f1f1-5229-4238-aeba-a38e48588e66" />
'| <img width="1080" height="2460" alt="Screenshot_2026-12-11-13-08-17-956_com android chrome" src="https://github.com/user-attachments/assets/6d64eaef-62c2-44e3-a878-a830d7598b07" />
 <img width="1080" height="2460" alt="Screenshot_2026-12-11-13-08-11-095_com android chrome" src="https://github.com/user-attachments/assets/b926a756-2f8d-4de3-8214-d0289e1c16c6" />
<img width="1080" height="2460" alt="Screenshot_2026-12-11-13-08-07-261_com android chrome" src="https://github.com/user-attachments/assets/fc6193c5-b5b6-4464-9357-e5087eb37940" />
<img width="1080" height="2460" alt="Screenshot_2026-12-11-13-08-02-548_com android chrome" src="https://github.com/user-attachments/assets/f6bd834e-5458-41c4-97d8-c05ec36823ee" />
<img width="1080" height="2460" alt="Screenshot_2026-12-11-13-07-58-661_com android chrome" src="https://github.com/user-attachments/assets/aee6ca98-002a-4c6d-9578-baa62b57c801" />
<img width="1080" height="2460" alt="Screenshot_2026-12-11-13-07-49-729_com android chrome" src="https://github.com/user-attachments/assets/561930f8-2121-49c1-ab06-9815320ae14d" />
<img width="1080" height="2460" alt="Screenshot_2026-12-11-13-07-43-561_com android chrome" src="https://github.com/user-attachments/assets/d88e80eb-4300-4449-9844-50c44071bc86" />
 |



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
