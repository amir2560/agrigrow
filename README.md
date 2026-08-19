# AgriGrow

**Your Farm. Your Language. Your Region. Your Intelligence.**

An all-in-one intelligent agriculture platform combining AI crop recommendation, soil analysis, weather intelligence, multi-language support, farm management, and more.

## Features

- AI Crop Recommendation (top 5 crops with explanations)
- 11 Language Support (English, Hindi, Kannada, Tamil, Telugu, Malayalam, Marathi, Bengali, Gujarati, Punjabi, Urdu)
- Personalized by region, soil, weather, and season
- Field / Farm Management
- Soil Analysis & Soil Guide
- Weather Intelligence with farming alerts
- Crop Calendar & Farm Planner
- Pest & Disease Advisory
- Expense & Harvest Tracking
- Government Schemes
- AI Agricultural Assistant
- Admin Dashboard

## Tech Stack

- **Frontend:** Next.js 15, React 19, Tailwind CSS
- **Backend:** FastAPI (Python), SQLAlchemy, PostgreSQL
- **ML:** Random Forest, Logistic Regression (scikit-learn)
- **Infra:** Docker Compose, PostgreSQL

## Getting Started

### Backend

```bash
cd backend
cp .env.example .env
pip install -r requirements.txt
uvicorn app.main:app --reload
```

### Frontend

```bash
cd frontend
npm install
npm run dev
```

### Docker

```bash
docker-compose up
```

## Project Structure

```
agrigrow/
├── backend/          # FastAPI backend
│   ├── app/
│   │   ├── api/      # API routes
│   │   ├── core/     # Config, DB, security
│   │   ├── models/   # SQLAlchemy models
│   │   ├── schemas/  # Pydantic schemas
│   │   ├── services/ # Business logic
│   │   └── ml/       # ML models
│   └── requirements.txt
├── frontend/         # Next.js frontend
│   ├── app/          # App router pages
│   ├── components/   # React components
│   ├── hooks/        # Custom hooks
│   ├── lib/          # Utilities & API client
│   ├── messages/     # i18n translations
│   └── types/        # TypeScript types
└── docker-compose.yml
```

## License

MIT
