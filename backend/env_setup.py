# env_setup.py
import os
from dotenv import load_dotenv

# Load .env globally
load_dotenv()

key = os.getenv("GEMINI_API_KEY")
if key:
    os.environ["GEMINI_API_KEY"] = key  # ensure persistence for child processes
    print("🌍 Environment setup: GEMINI_API_KEY ✅ loaded")
else:
    print("❌ Environment setup: GEMINI_API_KEY missing — check backend/.env")
    raise EnvironmentError("🚨 GEMINI_API_KEY not found in .env file")
