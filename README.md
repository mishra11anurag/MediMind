# MediMind – AI Healthcare Assistant

A beginner-friendly web application where users enter symptoms and receive **AI-generated educational health guidance** using Groq's LLM API.

> **Important:** MediMind is **NOT** a diagnosis tool and does **NOT** replace professional medical advice. Always consult a qualified healthcare provider.

---

## Tech Stack

| Layer      | Technology                          |
|------------|-------------------------------------|
| Frontend   | HTML, CSS, JavaScript               |
| Backend    | FastAPI (Python)                    |
| AI         | Groq (llama-3.3-70b-versatile)      |
| Deployment | Vercel (frontend) + Render (backend)|

---

## Project Structure

```
medimind/
├── frontend/          → Static website (deploy to Vercel)
│   ├── index.html
│   ├── css/styles.css
│   ├── js/app.js
│   ├── js/config.js
│   └── vercel.json
├── backend/           → API server (deploy to Render)
│   ├── main.py
│   ├── config.py
│   ├── requirements.txt
│   ├── models/schemas.py
│   └── services/
│       ├── groq_service.py
│       └── prompt_builder.py
└── docs/              → Presentation & architecture notes
```

---

## How It Works (Data Flow)

```
User → Frontend → FastAPI (/analyze) → Groq API → FastAPI → Frontend → Display
```

1. User enters symptoms on the webpage.
2. Frontend sends a `POST` request to the backend.
3. Backend builds a safety-focused prompt and calls Groq.
4. Groq returns educational guidance (not a diagnosis).
5. Backend returns JSON to the frontend.
6. Frontend displays the response with a medical disclaimer.

---

## Local Setup

### Prerequisites

- Python 3.10 or newer
- A [Groq API key](https://console.groq.com/keys)

### 1. Backend

```bash
cd backend
python -m venv venv

# Windows
venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Create .env file from the example
copy .env.example .env
# Edit .env and add your GROQ_API_KEY

# Run the server
uvicorn main:app --reload --port 8000
```

Backend runs at: `http://localhost:8000`  
API docs: `http://localhost:8000/docs`

### 2. Frontend

Open `frontend/index.html` with a local server (recommended for CORS):

```bash
cd frontend
python -m http.server 5500
```

Open: `http://localhost:5500`

> The frontend automatically uses `http://localhost:8000` when running locally (see `js/config.js`).

---

## Environment Variables (Backend)

Create `backend/.env`:

```env
GROQ_API_KEY=your_groq_api_key_here
ALLOWED_ORIGINS=http://localhost:5500,http://127.0.0.1:5500
DEFAULT_LLM_MODEL=llama-3.3-70b-versatile
```

| Variable           | Description                                      |
|--------------------|--------------------------------------------------|
| `GROQ_API_KEY`     | Your Groq API key (keep secret!)                 |
| `ALLOWED_ORIGINS`  | Comma-separated frontend URLs allowed by CORS    |
| `DEFAULT_LLM_MODEL`| LLM model name (default: `llama-3.3-70b-versatile`) |

---

## Deployment

### Backend → Render

1. Push this repo to GitHub.
2. Create a new **Web Service** on [Render](https://render.com).
3. Set **Root Directory** to `backend`.
4. **Build Command:** `pip install -r requirements.txt`
5. **Start Command:** `uvicorn main:app --host 0.0.0.0 --port $PORT`
6. Add environment variables: `GROQ_API_KEY`, `ALLOWED_ORIGINS` (your Vercel URL).

### Frontend → Vercel

1. Import the repo on [Vercel](https://vercel.com).
2. Set **Root Directory** to `frontend`.
3. Deploy (no build step needed for static HTML).
4. Update `frontend/js/config.js` with your Render backend URL.
5. Update `ALLOWED_ORIGINS` on Render to include your Vercel URL.

---

## API Endpoints

| Method | Endpoint   | Description                    |
|--------|------------|--------------------------------|
| GET    | `/health`  | Health check for deployment    |
| POST   | `/analyze` | Analyze symptoms with Groq     |

### Example Request

```json
POST /analyze
{
  "symptoms": "Headache and mild fever for 2 days",
  "duration": "2 days",
  "severity": "mild"
}
```

---

## Limitations

- Educational information only — not medical advice or diagnosis
- AI responses may be incomplete or incorrect (hallucinations)
- Does not know your full medical history
- Not for medical emergencies — call emergency services if needed

---

## Future Enhancements

- User accounts and symptom history
- Multi-language support
- Voice input for symptoms
- Stronger emergency keyword detection
- Integration with verified medical knowledge bases

---

## License

Educational / portfolio project.
