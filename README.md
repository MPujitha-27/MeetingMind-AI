# 📝 AI Meeting Minutes & Action Item Extractor

A full-stack AI web application that automatically extracts structured meeting minutes from raw transcripts — including summaries, action items, assigned persons, deadlines, priorities, and follow-up events.

---

## ✨ Features

| Feature | Details |
|---|---|
| 📋 Smart Summarization | BART (facebook/bart-large-cnn) with extractive fallback |
| ✅ Action Item Extraction | spaCy NER + custom regex pipeline |
| 👤 Person Detection | Named Entity Recognition (PERSON) |
| 📅 Deadline Parsing | Natural language dates (tomorrow, next Friday, 15 June…) |
| 🔴 Priority Tagging | Keyword heuristics (urgent → high, optional → low) |
| 📆 Event Detection | Follow-up meetings and review sessions |
| 📤 Export | DOCX (Word) and CSV download per session |
| 🗂️ Dashboard | Filter, search, edit, complete, delete tasks |
| 🌙 Dark Mode | Persisted via localStorage |
| 📜 History | Browse all past meeting sessions |

---

## 🗂️ Project Structure

```
meeting-minutes-ai/
├── backend/
│   ├── main.py                  # FastAPI app entry point
│   ├── requirements.txt
│   ├── models/
│   │   ├── database.py          # SQLAlchemy ORM models
│   │   └── schemas.py           # Pydantic request/response schemas
│   ├── routers/
│   │   ├── transcript.py        # POST /analyze-transcript, POST /upload-transcript
│   │   ├── tasks.py             # GET/PUT/DELETE/PATCH tasks
│   │   └── export.py            # GET /export/{id}/docx|csv
│   └── services/
│       ├── nlp_pipeline.py      # Full NLP pipeline (summarize, extract, classify)
│       └── task_service.py      # DB CRUD operations
│
└── frontend/
    ├── package.json
    ├── tailwind.config.js
    └── src/
        ├── App.jsx              # Root app with tab routing
        ├── index.js / index.css
        ├── utils/api.js         # Axios API client
        ├── hooks/
        │   ├── useMeeting.js    # Analysis state management
        │   └── useTasks.js      # Task CRUD hook
        ├── components/
        │   ├── layout/Navbar.jsx
        │   ├── TranscriptInput.jsx  # Paste / upload UI
        │   ├── ResultPanel.jsx      # Summary + tasks + events display
        │   ├── TaskCard.jsx         # Inline-editable task card
        │   ├── TaskDashboard.jsx    # Filtered task list with stats
        │   └── HistoryPanel.jsx     # Past sessions list
        └── pages/
            └── AnalyzePage.jsx
```

---

## 🚀 Quick Start

### Prerequisites
- Python 3.10+
- Node.js 18+
- pip, npm

---

### Backend Setup

```bash
cd backend

# 1. Create virtual environment
python -m venv venv
source venv/bin/activate        # Windows: venv\Scripts\activate

# 2. Install dependencies
pip install -r requirements.txt

# 3. Download spaCy English model
python -m spacy download en_core_web_sm

# 4. Start the server
uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

> **First run note:** The BART summarization model (~1.6 GB) will be downloaded automatically on first request. This takes a few minutes. Subsequent runs use the local cache.

Backend API docs: [http://localhost:8000/docs](http://localhost:8000/docs)

---

### Frontend Setup

```bash
cd frontend

# 1. Install dependencies
npm install

# 2. Install Tailwind CSS
npm install -D tailwindcss postcss autoprefixer
npx tailwindcss init -p

# 3. Start dev server
npm start
```

Frontend: [http://localhost:3000](http://localhost:3000)

---

## 🌐 API Reference

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/api/analyze-transcript` | Analyze pasted transcript text |
| `POST` | `/api/upload-transcript` | Upload a `.txt` transcript file |
| `GET`  | `/api/sessions` | List all meeting sessions |
| `GET`  | `/api/sessions/{id}` | Get session with tasks & events |
| `GET`  | `/api/tasks` | List tasks (filter by priority/status) |
| `PUT`  | `/api/tasks/{id}` | Update a task |
| `DELETE` | `/api/tasks/{id}` | Delete a task |
| `PATCH` | `/api/tasks/{id}/complete` | Mark task complete |
| `GET`  | `/api/export/{id}/docx` | Download session as DOCX |
| `GET`  | `/api/export/{id}/csv` | Download session as CSV |
| `GET`  | `/api/export` | Download all tasks as CSV |

---

## 🧠 NLP Pipeline

```
Transcript
    │
    ├─► Summarization (BART / extractive fallback)
    │
    ├─► Sentence Splitting
    │       │
    │       ├─► Action Item Detection (regex verb patterns)
    │       │       ├─► Person NER (spaCy → regex fallback)
    │       │       ├─► Deadline Extraction (dateparser + regex)
    │       │       └─► Priority Classification (keyword heuristics)
    │       │
    │       └─► Event Detection (meeting/follow-up patterns)
    │
    └─► Structured Output → SQLite → JSON API
```

### Priority Rules
| Signal | Priority |
|--------|----------|
| urgent, ASAP, critical, immediately, today/tonight deadline | **High** |
| no rush, whenever, optional, eventually | **Low** |
| everything else | **Medium** |

---

## 📋 Example

**Input Transcript:**
```
Ravi will prepare the project report by Friday. Anitha will collect customer 
feedback before Monday urgently. The team should review the Q3 budget by end 
of week. Sarah must schedule a kickoff meeting. Next review meeting on 15 June.
```

**Output:**
```json
{
  "summary": "Project planning session covering report preparation, customer feedback collection, budget review, and scheduling.",
  "tasks": [
    { "action": "Ravi will prepare the project report by Friday", "person": "Ravi", "deadline": "Friday", "priority": "medium" },
    { "action": "Anitha will collect customer feedback before Monday urgently", "person": "Anitha", "deadline": "Monday", "priority": "high" },
    { "action": "The team should review the Q3 budget by end of week", "person": null, "deadline": "end of week", "priority": "medium" },
    { "action": "Sarah must schedule a kickoff meeting", "person": "Sarah", "deadline": null, "priority": "high" }
  ],
  "events": [
    { "description": "Next review meeting on 15 June", "date_str": "15 June" }
  ]
}
```

---

## ⚙️ Configuration

| Variable | Default | Description |
|----------|---------|-------------|
| `REACT_APP_API_URL` | `http://localhost:8000/api` | Backend base URL |
| Database | `./meeting_minutes.db` | SQLite file path |
| Max file size | 5 MB | `.txt` upload limit |

---

## 🔧 Tech Stack

**Backend:** FastAPI · Uvicorn · SQLAlchemy · SQLite · python-docx  
**AI/NLP:** HuggingFace Transformers (BART) · spaCy · dateparser  
**Frontend:** React 18 · Tailwind CSS · Axios · React Icons  
**Fonts:** Playfair Display · Outfit · Fira Code

---

## 📦 Production Build

```bash
# Frontend
cd frontend && npm run build

# Backend (production server)
uvicorn main:app --host 0.0.0.0 --port 8000 --workers 2
```

---

## 🐛 Troubleshooting

| Problem | Fix |
|---------|-----|
| BART model not downloading | Check internet connection; model needs ~1.6 GB disk space |
| spaCy model missing | Run `python -m spacy download en_core_web_sm` |
| CORS errors in browser | Ensure backend is on port 8000 and CORS origins include 3000 |
| `python-docx` not found | Run `pip install python-docx` |
| Port 8000 in use | `uvicorn main:app --port 8001` and update `REACT_APP_API_URL` |

---

## 📄 License

MIT — free to use, modify, and distribute.
