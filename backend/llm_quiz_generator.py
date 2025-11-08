import os
import json
from dotenv import load_dotenv
import google.generativeai as genai

load_dotenv()
api_key = os.getenv("GEMINI_API_KEY")

if not api_key:
    raise ValueError("❌ GEMINI_API_KEY missing in .env file")
else:
    print("🔑 GEMINI_API_KEY loaded successfully")

# Configure the Gemini client
genai.configure(api_key=api_key)


def generate_quiz(article_title, article_text):
    """
    Generates a structured quiz using Gemini 2.5 Flash.
    Each quiz includes difficulty levels and suggested related topics.
    """
    model_name = "models/gemini-2.5-flash"  # ✅ Picked from your working model list

    try:
        model = genai.GenerativeModel(model_name)

        prompt = f"""
        You are an expert quiz generator.
        Using the following Wikipedia article, generate a JSON object with:
        {{
          "summary": "A short summary of the article (2-3 sentences).",
          "key_entities": ["Main people, places, or terms"],
          "related_topics": ["Related Wikipedia topics for further reading"],
          "questions": [
            {{
              "question": "The question text",
              "options": ["A", "B", "C", "D"],
              "correct_answer": "A or actual answer text",
              "explanation": "Short 1-2 sentence reasoning or fact",
              "difficulty": "easy | medium | hard"
            }},
            ...
          ]
        }}

        The output MUST be a valid JSON structure (no markdown, no commentary).

        Title: {article_title}
        Article Content: {article_text[:7000]}
        """

        response = model.generate_content(prompt)
        text = response.text.strip()

        try:
            return json.loads(text)
        except json.JSONDecodeError:
            start, end = text.find("{"), text.rfind("}") + 1
            return json.loads(text[start:end])

    except Exception as e:
        print("❌ [generate_quiz] Error:", e)
        raise
