import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { ChevronDown, ChevronUp, CheckCircle, XCircle } from "lucide-react";
import Loader from "./Loader";
import "./QuizDisplay.css";

export default function QuizDisplay() {
  const { quizId } = useParams();
  const navigate = useNavigate();

  const [quiz, setQuiz] = useState(null);
  const [expandedQuestion, setExpandedQuestion] = useState(null);
  const [selectedAnswers, setSelectedAnswers] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchQuiz = async () => {
      try {
        const res = await fetch(`http://127.0.0.1:8000/quiz/${quizId}`);
        const data = await res.json();
        console.log("Fetched quiz data:", data);

        if (data.error) {
          setError(data.error);
        } else {
          // ✅ Safe defaults — ensures no undefined crash
          const q = data.quiz || {};
          setQuiz({
            title: data.title || "Untitled Quiz",
            url: data.url || "",
            summary: q.summary || "No summary available.",
            questions: Array.isArray(q.questions) ? q.questions : [],
            keyEntities: q.key_entities || [],
            relatedTopics: q.related_topics || [],
          });
        }
      } catch (err) {
        console.error("Fetch error:", err);
        setError("Failed to load quiz");
      } finally {
        setLoading(false);
      }
    };

    fetchQuiz();
  }, [quizId]);

  const toggleQuestion = (index) => {
    setExpandedQuestion(expandedQuestion === index ? null : index);
  };

  const selectAnswer = (index, option) => {
    setSelectedAnswers({ ...selectedAnswers, [index]: option });
  };

  const isCorrect = (index, option) =>
    quiz.questions[index].correct_answer === option;

  const isSelected = (index, option) =>
    selectedAnswers[index] === option;

  // ✅ Safe rendering layers
  if (loading) return <Loader />;
  if (error) return <p className="error-text">{error}</p>;
  if (!quiz) return <p className="no-data-text">No quiz found</p>;
  if (!quiz.questions.length)
    return (
      <div className="quiz-wrapper">
        <button onClick={() => navigate(-1)} className="back-button">
          ← Back
        </button>
        <p className="no-data-text">No questions found for this quiz.</p>
      </div>
    );

  return (
    <div className="quiz-wrapper">
      <button onClick={() => navigate(-1)} className="back-button">
        ← Back
      </button>

      <div className="quiz-header">
        <h1 className="quiz-title">{quiz.title}</h1>
        {quiz.url && (
          <a
            href={quiz.url}
            target="_blank"
            rel="noopener noreferrer"
            className="article-link"
          >
            Read Article →
          </a>
        )}
      </div>

      {quiz.keyEntities.length > 0 && (
        <div className="entity-section">
          <h3 className="section-heading">Key Entities</h3>
          <div className="entity-tags">
            {quiz.keyEntities.map((e, i) => (
              <span key={i} className="entity-tag">
                {e}
              </span>
            ))}
          </div>
        </div>
      )}

      {quiz.relatedTopics.length > 0 && (
        <div className="topic-section">
          <h3 className="section-heading">Related Topics</h3>
          <div className="topic-tags">
            {quiz.relatedTopics.map((t, i) => (
              <span key={i} className="topic-tag">
                {t}
              </span>
            ))}
          </div>
        </div>
      )}

      <div className="questions-section">
        <h2 className="questions-heading">Quiz Questions</h2>
        {quiz.questions.map((question, idx) => {
          const isExpanded = expandedQuestion === idx;
          const userAnswer = selectedAnswers[idx];
          const hasAnswered = !!userAnswer;
          const userCorrect = hasAnswered && isCorrect(idx, userAnswer);

          return (
            <div key={idx} className="question-card">
              <button
                onClick={() => toggleQuestion(idx)}
                className="question-toggle"
              >
                <div className="question-label">
                 <p className={`difficulty-tag ${
                        (question.difficulty || "medium").trim().toLowerCase()
          }`}>
                  Difficulty: {(question.difficulty || "medium").toUpperCase()}
             </p>

                  <p className="question-number">Q{idx + 1}</p>
                  <p className="question-text">{question.question}</p>
                </div>

                <div className="question-icons">
                  {hasAnswered &&
                    (userCorrect ? (
                      <CheckCircle className="icon-correct" size={20} />
                    ) : (
                      <XCircle className="icon-wrong" size={20} />
                    ))}
                  {isExpanded ? (
                    <ChevronUp className="icon-toggle" size={20} />
                  ) : (
                    <ChevronDown className="icon-toggle" size={20} />
                  )}
                </div>
              </button>

              {isExpanded && (
                <div className="question-content">
                  {question.options?.map((option, oIdx) => {
                    const selected = isSelected(idx, option);
                    const correct = isCorrect(idx, option);

                    let optionClass = "option-btn";
                    if (selected && userCorrect)
                      optionClass += " option-correct";
                    else if (selected && !userCorrect)
                      optionClass += " option-wrong";
                    else if (correct && hasAnswered && !userCorrect)
                      optionClass += " option-show-correct";

                    return (
                      <button
                        key={oIdx}
                        onClick={() => selectAnswer(idx, option)}
                        className={optionClass}
                      >
                        <input
                          type="radio"
                          checked={selected}
                          onChange={() => selectAnswer(idx, option)}
                          className="option-radio"
                        />
                        <span className="option-text">{option}</span>
                        {selected && userCorrect && (
                          <CheckCircle size={18} className="icon-small" />
                        )}
                        {selected && !userCorrect && (
                          <XCircle size={18} className="icon-small" />
                        )}
                        {correct && hasAnswered && !userCorrect && (
                          <CheckCircle size={18} className="icon-small" />
                        )}
                      </button>
                    );
                  })}

                  {hasAnswered && (
                    <div
                      className={`explanation-box ${
                        userCorrect
                          ? "explanation-correct"
                          : "explanation-wrong"
                      }`}
                    >
                      <p>
                        <strong>Explanation:</strong>{" "}
                        {question.explanation || "No explanation provided."}
                      </p>
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>

      <div className="footer-summary">
        <p>
          Questions answered:{" "}
          <span>
            {Object.keys(selectedAnswers).length}/{quiz.questions.length}
          </span>
        </p>
      </div>
    </div>
  );
}
