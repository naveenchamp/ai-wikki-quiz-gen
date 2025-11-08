import React, { useState } from "react";
import { generateQuiz } from "../services/api";
import { useNavigate } from "react-router-dom";
import Loader from "../components/Loader";
import "./GenerateQuizTab.css";

function GenerateQuizTab() {
  const [url, setUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!url) {
      setError("Please enter a Wikipedia URL");
      return;
    }

    // Validate Wikipedia URL
    if (!url.includes('wikipedia.org')) {
      setError("Please enter a valid Wikipedia URL (e.g., https://en.wikipedia.org/wiki/...)");
      return;
    }

    setLoading(true);
    setError("");
    try {
      console.log("Generating quiz for URL:", url);
      const result = await generateQuiz(url);
      console.log("Quiz generated successfully:", result);
      setUrl("");
      // Navigate to the quiz page with the generated quiz ID
      if (result.id) {
        navigate(`/quiz/${result.id}`);
      } else {
        navigate("/history");
      }
    } catch (err) {
      console.error("Error generating quiz:", err);
      let errorMessage = err.message || "Failed to generate quiz. Please try again.";
      
      // Provide more specific error messages
      if (errorMessage.includes("Cannot connect to server")) {
        errorMessage = "Cannot connect to backend server. Please make sure the backend is running on http://localhost:8000";
      } else if (errorMessage.includes("GEMINI_API_KEY") || errorMessage.includes("API key")) {
        errorMessage = "API key error. Please check that GEMINI_API_KEY environment variable is set in the backend.";
      } else if (errorMessage.includes("scrape") || errorMessage.includes("Wikipedia")) {
        errorMessage = `Wikipedia error: ${errorMessage}`;
      }
      
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="generate-tab-container">
        <Loader />
      </div>
    );
  }

  return (
    <div className="generate-tab-container">
      <form onSubmit={handleSubmit} className="generate-form">
        <input
          type="url"
          placeholder="Enter Wikipedia URL (e.g., https://en.wikipedia.org/wiki/...)"
          value={url}
          onChange={(e) => {
            setUrl(e.target.value);
            setError("");
          }}
          className="url-input"
          disabled={loading}
        />
        {error && <p className="error-message">{error}</p>}
        <button type="submit" className="generate-btn" disabled={loading}>
          {loading ? "Generating..." : "Generate Quiz"}
        </button>
      </form>
    </div>
  );
}

export default GenerateQuizTab;
