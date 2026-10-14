# BrainBox AI Chatbot

A mobile style AI assistant built as a React web app inside a phone frame. Chat runs through a Groq hosted LLM. The cards and transactions section uses sample data.

## Tech stack

| Layer | Tech |
|---|---|
| Frontend | React (Vite) in a phone frame component. No native mobile build. |
| Backend | FastAPI |
| Database | MongoDB |
| AI | Groq API with a system prompt for each category. No RAG. |
| Auth | JWT |

## What is live and what is sample data

- The AI assistant is live. Each category card sends a prompt to the LLM through the backend, with streaming replies and saved chat history.
- The cards and transactions are sample data that is created when you sign up. There is no payment processing.

## Project structure

```
backend/
  app/
    api/        auth, chat, cards
    core/       config, security
    db/         MongoDB connection
    models/     Pydantic schemas
    services/   ai_service (Groq chat and category prompts)
    main.py
  requirements.txt
  environment.yml
frontend/
  src/
    components/   PhoneFrame, BottomNav
    data/         categories.js (prompt cards)
    pages/        Login, Signup, Assistant, Chat, History, Profile, CardDetail, CardSettings, Settings, Discover
    App.jsx
  package.json
```

## Setup

### 1. Groq API key

Create a free account at [console.groq.com](https://console.groq.com) and make an API key.

### 2. Backend

```bash
cd backend
conda env create -f environment.yml
conda activate brainbox-backend
copy .env.example .env
```

Fill in `GROQ_API_KEY` and `JWT_SECRET_KEY` in `.env`. Start MongoDB locally, or point `MONGODB_URI` at an Atlas cluster. Then:

```bash
uvicorn app.main:app --reload --port 8000
```

### 3. Frontend

```bash
cd frontend
npm install
npm run dev
```

Open http://localhost:5173 and sign up. The app opens in the phone frame with sample cards.

## Model

`GROQ_MODEL` in `.env` sets the model. The default is `openai/gpt-oss-120b`. Groq retires models from time to time, so check the [supported models page](https://console.groq.com/docs/models) if requests fail.

## Category prompts

Each card on the Assistant screen sends a fixed prompt, defined in `frontend/src/data/categories.js`. To add a card or category, edit that file. The backend receives the prompt text with a category tag that picks the system prompt in `ai_service.py`.

## Known gaps

- Only the two sample cards exist. There is no add or remove card flow.
