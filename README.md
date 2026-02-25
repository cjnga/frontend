# PhishGuard 🛡️

AI-powered mobile security app that detects phishing, scams, and fraud in messages, emails, links, and images.

## Features

- **Scan Text** — Paste any suspicious message or WhatsApp text
- **Scan Links** — Check suspicious URLs before clicking
- **Scan Emails** — Analyze full email content for phishing
- **Scan SMS** — Detect SMS scam patterns
- **Scan Images** — Upload screenshots, AI extracts & analyzes text
- **AI Verdict** — Risk score (0-100), reasons, probable source, matched scam patterns
- **Scan History** — View all past scans with risk indicators

## Tech Stack

| Layer | Tech |
|-------|------|
| Mobile App | React Native (Expo) + TypeScript |
| Backend API | FastAPI (Python) |
| AI Engine | OpenAI API (GPT-4.1-mini) |
| Database | MongoDB Atlas |
| OCR | Tesseract / OpenAI Vision |

---

## Quick Start (for your friend)

### Prerequisites

- **Node.js** (v18+) — [Download](https://nodejs.org)
- **Python** (3.10+) — [Download](https://python.org)
- **Expo Go** app on your phone — [Android](https://play.google.com/store/apps/details?id=host.exp.exponent) | [iOS](https://apps.apple.com/app/expo-go/id982107779)

### 1. Setup Backend

```bash
cd server

# Create .env file (copy from example and fill in your keys)
cp .env.example .env
# Edit .env and add:
#   OPENAI_API_KEY=sk-your-key-here
#   MONGODB_URI=mongodb+srv://user:pass@cluster.mongodb.net/phishguard

# Install Python dependencies
pip install -r requirements.txt

# Start server
python main.py
```

Server runs at `http://localhost:8000`

### 2. Setup Mobile App

```bash
# From project root (PhishGuard/)
npm install

# Create .env file for API connection
echo "EXPO_PUBLIC_API_BASE_URL=http://192.168.158.102:8000" > .env
# ☝️ Replace 192.168.158.102 with YOUR PC's actual IP address

# Start Expo dev server
npx expo start --clear
```

- Scan the QR code with **Expo Go** app on your phone
- Or press `a` for Android emulator / `w` for web

### 3. Connect App to Server

Create a `.env` file in the project root (PhishGuard/) with:
```
EXPO_PUBLIC_API_BASE_URL=http://YOUR_PC_IP:8000
```

**Find your PC IP:**
- Windows: `ipconfig` → look for "IPv4 Address"
- Mac/Linux: `ifconfig` → look for "inet"

**Important:** Use the same network for phone and PC!

Examples:
- Physical device: `EXPO_PUBLIC_API_BASE_URL=http://192.168.1.100:8000`
- Android emulator: `EXPO_PUBLIC_API_BASE_URL=http://10.0.2.2:8000`
- iOS simulator: `EXPO_PUBLIC_API_BASE_URL=http://localhost:8000`

---

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/scan` | Scan content for threats |
| GET | `/api/history` | Get scan history |
| GET | `/api/scan/:id` | Get specific scan result |
| DELETE | `/api/history` | Clear all history |
| GET | `/health` | Server health check |

### Scan Request Body
```json
{
  "content_type": "text | link | email | sms | image",
  "content": "The content to scan (or base64 image)",
  "title": "Optional label"
}
```

### Scan Response
```json
{
  "is_spam": true,
  "risk_score": 85,
  "risk_level": "high",
  "verdict": "Likely phishing attempt impersonating a bank",
  "reasons": ["Contains urgency keywords", "Suspicious URL detected"],
  "probable_source": "Fake banking SMS campaign",
  "source_category": "sms_scam",
  "matched_scams": [{"title": "Bank OTP Scam", "similarity": 0.92}],
  "recommendations": ["Do not click any links", "Report to your bank"],
  "confidence": 0.91
}
```

---

## Project Structure

```
PhishGuard/
├── app/                    # Expo Router screens
│   ├── _layout.tsx         # Root layout
│   ├── scan.tsx            # Scan input screen
│   ├── result.tsx          # Scan result screen
│   └── (tabs)/
│       ├── _layout.tsx     # Tab navigation
│       ├── index.tsx       # Home screen
│       ├── history.tsx     # Scan history
│       └── settings.tsx    # Settings
├── constants/
│   └── theme.ts            # Colors, spacing, typography
├── services/
│   └── api.ts              # API client
├── types/
│   └── index.ts            # TypeScript types
├── server/                 # FastAPI backend
│   ├── main.py             # API routes
│   ├── ai_service.py       # OpenAI integration
│   ├── ocr_service.py      # Image text extraction
│   ├── database.py         # MongoDB connection
│   ├── models.py           # Pydantic models
│   ├── config.py           # Environment config
│   ├── requirements.txt    # Python deps
│   └── .env.example        # Environment template
├── app.json                # Expo config
├── package.json
└── README.md
```

## Environment Variables (server/.env)

```
OPENAI_API_KEY=sk-...
MONGODB_URI=mongodb+srv://...
PORT=8000
```

---

Built with ❤️ using React Native + FastAPI + OpenAI
