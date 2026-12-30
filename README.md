<div align="center">

# ⚡ Foyer

### AI lead capture & conversion — qualify, score, book, and sync, on autopilot.

Foyer drops an AI concierge on your marketing site that **qualifies every visitor in real time**, **scores them with a transparent, live-tunable rubric**, **books demos**, fires **real alerts** for hot leads, sends **real confirmation emails**, and syncs everything into a **built-in, admin-gated CRM** with **funnel analytics**.

Next.js 14 · TypeScript · Tailwind · Framer Motion · SQLite · Groq / Anthropic

</div>

---

## ✨ Highlights

- **Conversational qualification** — an AI concierge ("Zia") asks one natural question at a time and maintains **structured state turn-by-turn** (never re-parsing the whole transcript), capturing name, company, industry, team size, use case, timeline, budget and email.
- **Deterministic, live-tunable scoring** — a pure function grades company size, budget, timeline and use-case fit on a transparent **0–13 rubric**. The LLM never guesses the score. Tune every weight from `/rubric` and re-score every existing lead instantly.
- **Smart routing** — Hot → instant booking + real alert; Warm → booking offer; Cold → real nurture-resource email.
- **Objection handling** — "too expensive", "not ready", "need approval" and "just exploring" are detected mid-conversation and answered with tailored rebuttals.
- **Anti-troll moderation** — profanity/gibberish answers are rejected and re-prompted (rule-based, no key needed); repeat offenders are flagged and capped cold so they never page sales.
- **Answers questions** — a built-in mini-FAQ lets Zia explain what Foyer does, how it works, and pricing, mid-conversation, plus quick-reply chips that always match the question being asked.
- **Voice input** — visitors can dictate answers via the browser's native Speech-to-Text (free, no API key).
- **Transparent CRM** — click any lead to see *why* it scored the way it did, every captured answer, and the full transcript. One complete contact record per person — chat-collected details merge in automatically the moment an email is captured, whether that happens mid-chat, via the booking card, or via the nurture-resource card.
- **Real integrations, not mocks** — Gmail SMTP / Resend for real confirmation + nurture emails, a real Slack Incoming Webhook for hot-lead alerts, and an n8n webhook hook — all env-gated and no-op cleanly when unset.
- **Reliable by design** — any AI provider failure (rate limit, outage, bad key, timeout) falls back automatically to a keyless rules engine. The chat degrades, it never breaks.
- **Public live demo** — [`/demo`](https://flowzint-indol.vercel.app/demo) shows the full dashboard without a login. It runs on a separate in-memory sample database, so real visitor data never appears in it.
- **Admin-gated dashboards** — `/crm`, `/analytics` and `/rubric` require sign-in (company email domain + shared password via signed session cookies). The marketing site and chatbot stay fully public.
- **Light & dark themes** — toggle in the nav / dashboard, dark by default, preference persisted.
- **Embedded booking** — generated slots across the next business days, with a polished confirmation animation, reachable from the chat or a standalone `/book-demo` page.
- **Live CRM & analytics** — contacts, leads, opportunities and meetings, plus a real conversion funnel with drop-off %, objection stats, KPI cards with real week-over-week deltas, and a 14-day activity chart.

## 🧱 Tech stack

| Layer        | Choice                                                        |
| ------------ | -------------------------------------------------------------- |
| Framework    | Next.js 14 (App Router) + TypeScript                           |
| Styling      | Tailwind CSS + shadcn/ui + custom dark glass theme              |
| Animation    | Framer Motion                                                   |
| Fonts        | Space Grotesk (display) + Inter (body) via next/font            |
| Database     | SQLite via better-sqlite3 (auto-seeded on first run)            |
| AI           | Groq (free tier, OpenAI-compatible) primary, Anthropic optional, keyless rules engine as universal fallback |
| Auth         | Dependency-free signed session cookies (Web Crypto) gating the admin dashboards |
| Email        | Gmail SMTP (nodemailer) or Resend — real delivery, env-gated     |
| Charts       | Recharts + hand-rolled SVG sparklines/funnel                    |
| Icons        | lucide-react                                                     |

---

## 🚀 Quick start

```bash
# 1. Install
npm install

# 2. Configure (all optional — Foyer runs fully with an empty .env)
cp .env.example .env
#   → AI: set GROQ_API_KEY (free at console.groq.com) for fluent conversation;
#     without a key, Foyer uses its built-in rules engine — scoring needs no key at all.
#   → Admin login: set ADMIN_PASSWORD + AUTH_SECRET to unlock /crm, /analytics, /rubric
#     (email must end in @ADMIN_EMAIL_DOMAIN, default foyer.com).
#   → Real email: set GMAIL_USER + GMAIL_APP_PASSWORD for real booking/nurture emails.

# 3. Run — the database auto-seeds on first boot
npm run dev
```

Open **http://localhost:3000**.

| Route         | What it is                                                       |
| ------------- | ----------------------------------------------------------------- |
| `/`           | Marketing home (hero, features, testimonials)                     |
| `/pricing`    | Pricing tiers + FAQ                                                |
| `/book-demo`  | Standalone booking calendar                                        |
| `/docs/inbound-conversion-playbook` | Real gated content sent to cold/nurture leads       |
| `/login`      | Admin sign-in (company email + shared password)                    |
| `/demo`       | Public read-only dashboard on sample data — no sign-in              |
| `/crm`        | Internal CRM dashboard — admin-gated                                |
| `/analytics`  | Conversion funnel + KPIs — admin-gated                              |
| `/rubric`     | Live scoring-rubric editor — admin-gated                            |

> The chat widget lives in the bottom-right corner of every marketing page. Lead scores are **only** ever visible on the gated admin dashboards — never to the visitor.

### Scripts

| Command            | Description                                    |
| ------------------ | ---------------------------------------------- |
| `npm run dev`      | Start the dev server (auto-seeds if empty)     |
| `npm run build`    | Production build                               |
| `npm run start`    | Run the production build                       |
| `npm run seed`     | Seed the database with demo data (no-op if already seeded) |
| `npm run db:reset` | Wipe and re-seed the database from scratch     |
| `npm run lint`     | Lint                                           |

---

## 🏗️ Architecture

```mermaid
flowchart TD
    V[Website visitor] -->|chats| W[Chat Widget<br/>Framer Motion + voice input]
    W -->|POST /api/chat| O[Turn Orchestrator]

    O --> M{Moderation gate}
    M -->|profane/gibberish| RJ[Reject + re-prompt<br/>flags troll sessions]
    M -->|clean| Q{Qualification engine}

    Q -->|GROQ_API_KEY set| G[Groq tool-use<br/>structured extraction]
    Q -->|ANTHROPIC_API_KEY set, no Groq| C[Claude tool-use]
    Q -->|no key / provider down| H[Keyless rules engine]
    G -.fails.-> H
    C -.fails.-> H
    G --> S[QualificationState<br/>maintained turn-by-turn]
    C --> S
    H --> S

    S --> SC[scoreLead&#40;&#41;<br/>pure, live-tunable rubric]
    SC --> R{Route by temperature}
    R -->|Hot| HOT[Booking + real Slack alert + Opportunity]
    R -->|Warm| WARM[Booking offer]
    R -->|Cold| COLD[Real nurture email + resource]

    O --> DB[(SQLite)]
    HOT --> DB
    WARM --> DB
    COLD --> DB

    DB --> AUTH{Admin session?}
    AUTH -->|no| LOGIN[/login/]
    AUTH -->|yes| CRM[/crm dashboard/]
    AUTH -->|yes| AN[/analytics funnel/]
    AUTH -->|yes| RB[/rubric editor/]
    HOT --> BELL[Notification bell<br/>polled every 5s]
```

### How state is maintained (not re-parsed)

Each turn, the orchestrator loads the session's `QualificationState`, sends the transcript to the qualification engine, and merges **only the newly extracted fields** back into that state (`mergeState`). Scoring runs on the accumulated state via a pure function against the live-tunable rubric — so the score is deterministic and auditable, and the LLM is never asked "what's the score?". Extraction is also **grounded**: an email is only accepted if it's well-formed *and* actually appears in what the visitor typed, so a model can't invent CRM data.

### Data model

```
contacts ──1:N── leads ──1:1── opportunities
   │               │
   │               └──1:N── meetings
   │
chat_sessions ──1:N── chat_messages
events            (funnel milestones, deduped per session)
slack_notifications
```

Every visitor gets **one** contact record, enriched over time: the chat fills in name/company/industry/size as they answer, and the moment they share an email — mid-chat, via the booking card, or via the nurture card — that same record is completed rather than a second bare one being created.

---

## 🎯 Scoring rubric

Scoring is a **pure function** (`src/lib/scoring.ts`) — fully deterministic, testable, and never LLM-guessed. It's **intent-first**: budget, timeline and use-case fit dominate, and company size is only a small modifier — so a small-but-serious, well-funded, urgent buyer is never mislabelled as cold.

| Dimension        | Signal                          | Points (default) |
| ---------------- | -------------------------------- | :---------------: |
| **Budget**       | at/above anchor tier ($499/mo)   |         4          |
|                  | vague / unsure                   |         2          |
|                  | below tier                       |         0          |
| **Timeline**     | < 1 month                        |         4          |
|                  | 1–3 months                       |         2          |
|                  | 3 months+ / exploring            |         1          |
| **Use-case fit** | clear match                      |         3          |
|                  | vague                            |         1          |
| **Company size** | 500+                              |         2          |
| _(modifier)_     | 51–500                            |         1          |
|                  | 1–50                               |         0          |

**Total 0–13 →** default thresholds `0–4` **Cold** 🔵 · `5–8` **Warm** 🟠 · `9–13` **Hot** 🔴 — every weight and threshold above is editable live from **`/rubric`**, with a preview of the score bands and a one-click **re-score every existing lead**, reporting exactly how many leads changed temperature.

The full breakdown (how each dimension contributed) is visible per-lead in the CRM — click any lead row to open its detail drawer with the score rationale, captured answers, and full chat transcript.

| Temperature | Routing                                                        |
| ----------- | ---------------------------------------------------------------- |
| 🔴 Hot      | Immediate booking offer **+ real Slack alert (if configured)** + Opportunity |
| 🟠 Warm     | Booking offer (no alert)                                          |
| 🔵 Cold     | Real nurture-resource email + newsletter capture                  |

---

## 🔐 Admin access

`/crm`, `/analytics` and `/rubric` require sign-in — enforced by middleware, not just hidden navigation. Access needs **both**:

1. An email ending in `ADMIN_EMAIL_DOMAIN` (default `foyer.com` — any `you@foyer.com` works, it's a domain check, not a real mailbox)
2. The shared `ADMIN_PASSWORD`

Sessions are signed, HttpOnly cookies (Web Crypto HMAC, verified in both Node and Edge runtimes) — no external auth provider, no database table, nothing to break. The marketing site and chatbot are never gated.

**To sign in:**

1. Set `ADMIN_PASSWORD` and `AUTH_SECRET` in `.env` (local) or your host's environment variables (deployed) — see `.env.example`. If `ADMIN_PASSWORD` is unset, sign-in fails closed (the dashboards stay locked for everyone, including you).
2. Visit any gated route (e.g. `/crm`) — you'll be redirected to `/login`.
3. Enter any email ending in `@ADMIN_EMAIL_DOMAIN` (e.g. `admin@foyer.com`) and the password you set as `ADMIN_PASSWORD`.
4. The session lasts 12 hours; sign out from the account menu in the dashboard topbar.

---

## 🗂️ Project structure

```
src/
├── app/
│   ├── (marketing)/        # home, pricing, book-demo, playbook
│   ├── (dashboard)/        # crm, analytics, rubric (+ sidebar/topbar)
│   ├── login/               # admin sign-in
│   ├── api/
│   │   ├── auth/            # login, logout
│   │   ├── chat/             # qualification turns
│   │   ├── booking/          # slots + booking
│   │   ├── notifications/    # alert bell
│   │   ├── newsletter/       # nurture-resource capture
│   │   └── crm/               # lead detail, rubric CRUD
│   └── layout.tsx           # fonts + root shell
├── components/
│   ├── ui/                  # shadcn/ui primitives
│   ├── chat/                # ChatWidget, voice input hook
│   ├── marketing/            # navbar, footer, hero, sections
│   ├── dashboard/             # sidebar, KPI cards, CRM/analytics views, rubric editor, user menu
│   └── shared/                 # lead-score badge
├── lib/
│   ├── db.ts                 # SQLite connection + schema
│   ├── repo.ts                # all data access + analytics queries
│   ├── scoring.ts              # pure, weight-driven scoring rubric
│   ├── conversation.ts         # state, rebuttals, routing copy, moderation
│   ├── orchestrator.ts          # qualify → score → route → persist
│   ├── llm/                     # groq.ts, anthropic.ts, fallback.ts, shared.ts, index.ts (dispatcher)
│   ├── integrations.ts           # real email (Gmail/Resend), Slack webhook, n8n
│   ├── auth.ts                    # signed session tokens
│   ├── booking.ts                  # slot generation
│   └── seed.ts                      # deterministic demo-data generator
├── middleware.ts             # gates /crm, /analytics, /rubric and their APIs
├── instrumentation.ts        # auto-seed on server boot
└── scripts/                  # seed.ts, reset.ts
```

## 🔌 API reference

| Endpoint             | Method | Purpose                                              |
| --------------------- | ------ | ------------------------------------------------------ |
| `/api/chat`           | POST   | Start a session / process a qualification turn         |
| `/api/booking`        | GET    | Fetch available slots                                   |
| `/api/booking`        | POST   | Book a meeting (creates Meeting + Opportunity, sends real confirmation email) |
| `/api/newsletter`     | POST   | Capture a cold-lead email, sends the real nurture-resource email |
| `/api/notifications`  | GET    | List alerts + unread count (bell polls this)             |
| `/api/notifications`  | POST   | Mark alerts read                                           |
| `/api/auth/login`     | POST   | Admin sign-in — sets the signed session cookie              |
| `/api/auth/logout`    | POST   | Clear the session cookie                                     |
| `/api/crm/lead`       | GET    | Full lead detail (breakdown, transcript)                       |
| `/api/crm/rubric`     | GET/POST | Read, save, or reset the live scoring rubric            |
| `/api/demo/*`         | GET/POST | Sample-data versions for `/demo` — public, saves nothing |

`/api/crm/*` and `/api/notifications` require an admin session and return `401` without one.

AI provider keys and email/Slack credentials are read **server-side only** — none of them ever reach the browser bundle.

---

## 🚫 Non-goals

By design, Foyer does **not** implement real Slack/Teams/Calendly **OAuth** (the Slack integration is a real Incoming Webhook, not an OAuth app), an A/B-testing framework, a no-code flow builder, multi-tenant auth (one shared admin login, not per-customer accounts), or real SMS.

## 📄 License

MIT — a fictional product built for a hackathon demo.
