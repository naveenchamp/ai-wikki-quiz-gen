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
    Generates a quiz using Gemini 2.5 Flash.
    """
    model_name = "models/gemini-2.5-flash"

    try:
        model = genai.GenerativeModel(model_name)

        prompt = f"""
        Create a JSON object with:
        - "summary": short summary of the article
        - "questions": 5 objects, each with
          - "question"
          - "options" (array of 4)
          - "correct_answer"
          - "explanation": brief explanation for each answer
        Use this Wikipedia article:

        Title: {article_title}
        Content: {article_text[:7000]}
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
