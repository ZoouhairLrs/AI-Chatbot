# EdTech Mini Chatbot (Flask + React + Tailwind)

A compact two-question learning chatbot. Answers are scored with simple keyword matching and immediate, supportive feedback.

## Run locally

Backend

```
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
python app.py
```

Frontend

```
cd frontend
npm install
# Optional: configure
# echo VITE_API_BASE_URL=http://localhost:5000 > .env
# echo VITE_DEBUG=true >> .env
npm run dev
```

## API

- POST `/ask`
- Body: `{ "question_id": "q1" | "q2", "answer": "string" }`
- Response: `{ question, answer, score, feedback }`

## Scoring logic (for recruiters)

- Each question defines up to 5 keywords that represent core ideas.
- The user answer is lowercased and checked via substring includes against each keyword.
- Each matched keyword = 1 point. Score is capped at 5.
- Feedback tiers (educational tone):
  - Score 0: Suggest 2–3 concepts to start with.
  - Score 1–2: Acknowledge matches, recommend missing concepts.
  - Score 3–4: Praise near-complete coverage, suggest final ideas.
  - Score 5: Celebrate comprehensive coverage.

Design rationale

- Transparent and explainable scoring for formative assessment.
- Deterministic, fast, no external model dependency.
- Easy to extend: weights, synonyms/stemming, partial matches, or upgrade to rubric/LLM.

## Frontend UX highlights

- Dark minimalist UI, centered chat bubbles: bot (gray), user (dark), feedback (green tint).
- Progress bar (0%, 50%, 100%).
- Results card after last question: average score and badge
  - <3: 🌱 Keep Learning
  - 3–<5: 🔥 Good Learner
  - 5: 🏆 Excellent Answer
- Bonus: Floating circular button opens a centered modal with smooth scale/opacity animation. Restart resets the flow.

## Structure

- `backend/app.py`: Flask API and scoring logic.
- `backend/requirements.txt`: dependencies.
- `frontend/`: Vite + React + Tailwind app
  - `src/App.jsx`: chat flow and UI
  - `src/components/ChatBubble.jsx`: bubble component
  - `src/services/api.js`: API helper

## Screenshots

![Chatbot Screenshot](images/Screenshot%202025-08-27%20105341.png)
![Chatbot Screenshot](images/Screenshot%202025-08-27%20105417.png)
![Chatbot Screenshot](images/Screenshot%202025-08-27%20105440.png)
![Chatbot Screenshot](images/Screenshot%202025-08-27%20105501.png)
