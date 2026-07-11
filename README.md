# BrainBox AI Chatbot

A mobile style AI assistant app, built as a React web app styled inside a phone frame mockup, matching the original BrainBox UI/UX design. Real AI chat through a Groq hosted LLM, plus a mock cards and transactions section for the financial side of the app.

## Tech stack

| Layer | Tech |
|---|---|
| Frontend | React (Vite), styled inside a phone frame component, no native mobile build |
| Backend | FastAPI |
| Database | MongoDB |
| AI | Groq API (Llama 3.3 70B by default), category aware system prompts, no RAG in this project |
| Auth | JWT |

## What is real vs mock

The AI assistant is fully real, every category card sends an actual prompt to a live LLM through the backend, with streaming responses and persisted chat history, same pattern as the Legal AI Chatbot project.

The cards and transactions section is entirely mock data, generated automatically when you sign up. No real payment processor, no real money, purely for demonstrating the UI and a believable data model.

## Project structure

```
brainbox/
├── backend/
│   ├── app/
│   │   ├── api/          auth, chat, cards
│   │   ├── core/           config, security
│   │   ├── db/               mongodb connection
│   │   ├── models/          pydantic schemas
│   │   ├── services/        ai_service (Groq chat, category prompts)
│   │   └── main.py
│   ├── requirements.txt
│   └── environment.yml
├── frontend/
│   ├── src/
│   │   ├── components/     PhoneFrame, BottomNav
│   │   ├── data/             categories.js (prompt card content)
│   │   ├── pages/            Login, Signup, Assistant, Chat, History, Profile, CardDetail, CardSettings, Settings
│   │   └── App.jsx
│   └── package.json
└── .gitignore
```

## Setup

### 1. Get a Groq API key
Free account at console.groq.com.

### 2. Backend
```bash
cd backend
conda env create -f environment.yml
conda activate brainbox-backend
copy .env.example .env
```
Fill in `GROQ_API_KEY` and `JWT_SECRET_KEY` in `.env`. Start MongoDB locally, or point `MONGODB_URI` at an Atlas cluster, then:
```bash
uvicorn app.main:app --reload --port 8000
```

### 3. Frontend
```bash
cd frontend
npm install
npm run dev
```
Visit `http://localhost:5173`, sign up, and the app opens inside the phone frame with mock cards already seeded.

## Category prompts

Every card in the Assistant home screen (Social Media, Health, Sports, Music) sends a specific pre written prompt to the chat, defined in `frontend/src/data/categories.js`. Add new cards or categories by editing that file, no backend changes needed, the backend just receives whatever text is sent along with a category tag that selects the right system prompt in `ai_service.py`.

## Roadmap

- [ ] Add card functionality (currently only the two seeded cards exist, no add/remove card flow yet)
- [ ] Push notifications style toast for new AI responses
- [ ] Voice input for chat
- [ ] Discover tab currently just reuses the Assistant screen, could become a separate trending prompts feed
