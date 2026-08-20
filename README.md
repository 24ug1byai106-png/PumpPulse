# ⛽ PumpPulse

> **"Turn Every Drop Into a Better Decision"**

PumpPulse is an **AI-powered Petrol Pump Business Intelligence & Operations Platform** built for Indian fuel station owners and managers. It converts raw petrol pump operational data into actionable analytics, anomaly detection, financial reconciliation, inventory intelligence, and AI-powered strategic decisions.

---

## 🚀 Live Features

| Module | Description |
|--------|-------------|
| 📊 **Dashboard** | Real-time station KPIs — revenue, fuel litres, margin, shift status |
| 📈 **Sales Analytics** | Daily/weekly/monthly fuel sales trends, petrol vs diesel breakdown |
| ⛽ **Fuel & Inventory** | Tank gauge levels, reorder alerts, live fuel price board |
| 🔄 **Shift Operations** | Open/close shifts, operator assignment, shift-level P&L |
| 💰 **Reconciliation** | POS terminal cash audit — expected vs collected with variance detection |
| 🚛 **Fleet Accounts** | Fleet customer management, credit accounts, vehicle-level tracking |
| ⚠️ **Anomaly Engine** | Z-score statistical anomaly detection — variance, spikes, tank dips |
| 🤖 **AI Analyst** | Groq LLaMA 3.3-70B + Gemini powered strategic business analysis |
| 💬 **AI Chat** | Natural language Q&A over your station's operational data |
| 📂 **Data Upload** | CSV, XLSX, and receipt photo (OCR) ingestion engine |
| 📄 **Reports** | Daily executive PDF export with full P&L and audit summary |

---

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| **Framework** | Next.js 16 (App Router) |
| **Language** | TypeScript |
| **Database** | Supabase PostgreSQL + In-memory store |
| **Auth** | Supabase Auth |
| **AI Engine** | Groq API (LLaMA 3.3-70B) + Google Gemini 2.5 |
| **Validation** | Zod |
| **Styling** | Vanilla CSS — Digital Petrol Bunk Design System |
| **Icons** | Lucide React |
| **Build** | Turbopack |
| **Deployment** | Vercel-compatible |

---

## 📁 Project Structure

```
PumpPulse/
├── app/
│   ├── page.tsx              # Main app — all tabs, navigation, UI
│   ├── layout.tsx            # Root layout, fonts, meta tags
│   ├── globals.css           # Design system CSS tokens & animations
│   └── api/
│       ├── dashboard/        # GET station KPIs & metrics
│       ├── sales/            # GET daily sales, trends, summary
│       ├── fuel/
│       │   ├── tanks/        # GET tank levels & inventory
│       │   └── prices/       # GET/PUT live fuel prices
│       ├── shifts/           # GET/POST shifts, start, close
│       ├── reconciliation/   # GET shift reconciliation data
│       ├── customers/        # GET customers & fleet accounts
│       ├── anomalies/        # GET Z-score anomaly detection
│       ├── products/         # GET lubricant & product sales
│       ├── deliveries/       # GET tanker delivery records
│       ├── ai/
│       │   ├── analyze/      # POST AI strategic analysis
│       │   └── chat/         # POST AI Q&A chat
│       ├── upload/           # POST CSV/XLSX/image ingestion
│       ├── reports/          # GET daily executive report
│       └── demo-data/        # POST load/clear demo data
├── lib/
│   ├── db.ts                 # In-memory data store + Supabase client
│   ├── gemini.ts             # Groq + Gemini AI integration
│   ├── uploadParser.ts       # CSV/XLSX/OCR parsing engine
│   ├── calculations.ts       # Fuel revenue, margin, Z-score calculations
│   └── apiHelper.ts          # API response helpers
├── __tests__/
│   └── calculations.test.ts  # Unit tests (Vitest)
├── .env.local                # Environment variables (not committed)
└── README.md
```

---

## ⚡ Getting Started

### 1. Clone the Repository

```bash
git clone https://github.com/24ug1byai106-png/PumpPulse.git
cd PumpPulse
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Configure Environment Variables

Create a `.env.local` file in the project root:

```env
# Supabase
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key

# AI APIs
GROQ_API_KEY=your_groq_api_key
GEMINI_API_KEY=your_gemini_api_key
```

### 4. Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### 5. Load Demo Data

Click **"Load 30D Demo Data"** in the top navigation to populate 30 days of sample petrol pump data instantly.

---

## 📊 Data Upload — CSV Format

For real sales data uploads, use this CSV column format:

```csv
date,petrol_litres,diesel_litres,cash,upi,card,credit,total
2026-08-19,2450,3120,48950,62900,16800,11200,139850
2026-08-18,1800,1510,39200,54100,12400,8800,114500
```

Supported file types: `.csv`, `.xlsx`, `.xls`, `.png`, `.jpg`, `.pdf`

---

## 🤖 AI Features

### Strategic AI Analyst
- Powered by **Groq LLaMA 3.3-70B** (ultra-fast inference)
- Falls back to **Google Gemini 2.5** if needed
- Generates executive summaries, risk flags, and revenue opportunities

### AI Chat Assistant
- Ask natural language questions about your station data
- e.g. *"Why did diesel sales drop last week?"*
- e.g. *"What is my best performing shift?"*

---

## 🧪 Testing

```bash
# Run unit tests
npx vitest run

# TypeScript type check
npx tsc --noEmit

# Production build
npm run build
```

**Test coverage**: 8/8 unit tests passing (fuel revenue, margin, Z-score calculations)

---

## 🚀 Deployment (Vercel)

1. Push to GitHub
2. Import the repository on [vercel.com](https://vercel.com)
3. Add all environment variables from `.env.local` to Vercel project settings
4. Deploy — all 25 API routes are serverless-compatible

---

## 🎨 Design System

PumpPulse uses a **Digital Petrol Bunk** design language:

| Token | Value | Usage |
|-------|-------|-------|
| `--deep-petrol-blue` | `#003B73` | Brand primary, headers |
| `--fuel-orange` | `#F58220` | Accents, highlights |
| `--station-navy` | `#102A43` | Body text |
| `--forecourt-white` | `#F8F9FA` | Background |
| `--gauge-green` | `#22C55E` | Success states |

---

## 📡 API Routes Reference

| Method | Route | Description |
|--------|-------|-------------|
| `GET` | `/api/dashboard` | Station KPIs |
| `GET` | `/api/sales` | Daily sales records |
| `GET` | `/api/sales/summary` | Aggregated sales summary |
| `GET` | `/api/sales/trends` | Weekly trend data |
| `GET` | `/api/fuel/tanks` | Tank levels |
| `GET` | `/api/fuel/prices` | Fuel prices |
| `GET` | `/api/shifts` | Shift records |
| `POST` | `/api/shifts/start` | Start new shift |
| `POST` | `/api/shifts/close` | Close active shift |
| `GET` | `/api/reconciliation` | Cash reconciliation data |
| `GET` | `/api/customers` | Customer list |
| `GET` | `/api/customers/fleet` | Fleet accounts |
| `GET` | `/api/anomalies` | Detected anomalies |
| `POST` | `/api/ai/analyze` | AI strategic analysis |
| `POST` | `/api/ai/chat` | AI chat Q&A |
| `POST` | `/api/upload` | File upload & parse |
| `GET` | `/api/reports` | Executive report |
| `POST` | `/api/demo-data/load` | Load demo data |
| `POST` | `/api/demo-data/clear` | Clear demo data |

---

## 👨‍💻 Built With

- [Next.js](https://nextjs.org/) — React framework
- [Supabase](https://supabase.com/) — PostgreSQL database & auth
- [Groq](https://groq.com/) — Ultra-fast LLaMA inference
- [Google Gemini](https://ai.google.dev/) — AI analysis
- [Lucide React](https://lucide.dev/) — Icons
- [Vercel](https://vercel.com/) — Deployment platform

---

## 📄 License

MIT License — © 2026 PumpPulse Technologies Pvt. Ltd.

---

*Built for Indian petrol pump owners. Powered by AI. Designed to feel like a premium digital fuel station.*
