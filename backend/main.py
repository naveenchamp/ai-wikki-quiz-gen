from fastapi import FastAPI, Request, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from datetime import datetime
from database import SessionLocal, Base, engine, Quiz
from scraper import scrape_wikipedia
from llm_quiz_generator import generate_quiz
import json

app = FastAPI()

# CORS for frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

Base.metadata.create_all(bind=engine)


# -------------------- GENERATE QUIZ --------------------
@app.post("/generate_quiz")
async def generate_quiz_endpoint(request: Request):
    db = SessionLocal()
    try:
        data = await request.json()
        url = data.get("url")
        if not url:
            return {"error": "URL is required"}

        title, text = scrape_wikipedia(url)
        quiz_json = generate_quiz(title, text)

        new_quiz = Quiz(
            url=url,
            title=title,
            date_generated=datetime.utcnow(),
            scraped_content=text,
            full_quiz_data=json.dumps(quiz_json)
        )
        db.add(new_quiz)
        db.commit()
        db.refresh(new_quiz)

        return {"id": new_quiz.id, "title": title, "quiz": quiz_json}
    except Exception as e:
        print("❌ [generate_quiz_endpoint] Error:", e)
        return {"error": str(e)}
    finally:
        db.close()


# -------------------- GET QUIZ BY ID --------------------
@app.get("/quiz/{quiz_id}")
def get_quiz(quiz_id: int):
    db = SessionLocal()
    quiz = db.query(Quiz).filter(Quiz.id == quiz_id).first()
    db.close()

    if not quiz:
        return {"error": "Quiz not found"}

    data = json.loads(quiz.full_quiz_data)

    # ✅ Ensure explanations and difficulty levels are always present
    for q in data.get("questions", []):
        if not q.get("explanation"):
            q["explanation"] = f"The correct answer is {q.get('correct_answer')}."
        if not q.get("difficulty"):
            q["difficulty"] = "medium"

    if "related_topics" not in data:
        data["related_topics"] = []
    if "key_entities" not in data:
        data["key_entities"] = []

    return {
        "id": quiz.id,
        "title": quiz.title,
        "url": quiz.url,
        "quiz": data,
    }



# -------------------- GET HISTORY --------------------
@app.get("/history")
def get_history():
    db = SessionLocal()
    quizzes = db.query(Quiz).order_by(Quiz.date_generated.desc()).all()
    db.close()
    return [
        {
            "id": q.id,
            "title": q.title,
            "url": q.url,
            "created_at": q.date_generated.isoformat() if q.date_generated else None,
        }
        for q in quizzes
    ]


# -------------------- DELETE QUIZ --------------------
@app.delete("/quiz/{quiz_id}")
def delete_quiz(quiz_id: int):
    db = SessionLocal()
    try:
        quiz = db.query(Quiz).filter(Quiz.id == quiz_id).first()
        if not quiz:
            raise HTTPException(status_code=404, detail="Quiz not found")

        db.delete(quiz)
        db.commit()

        quizzes = db.query(Quiz).order_by(Quiz.date_generated.desc()).all()
        remaining = [
            {
                "id": q.id,
                "title": q.title,
                "url": q.url,
                "created_at": (
                    q.date_generated.isoformat() if q.date_generated else None
                ),
            }
            for q in quizzes
        ]

        return {"message": "Quiz deleted successfully", "remaining": remaining}

    except Exception as e:
        db.rollback()
        print("❌ [delete_quiz] Error:", e)
        raise HTTPException(status_code=500, detail=str(e))
    finally:
        db.close()