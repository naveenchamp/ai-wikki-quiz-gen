import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { getQuizHistory } from "../services/api";
import HistoryTable from "../components/HistoryTable";
import Loader from "../components/Loader";

function HistoryTab() {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    fetchHistory();
  }, []);

  const fetchHistory = async () => {
    try {
      setLoading(true);
      setError("");
      const data = await getQuizHistory();
      setHistory(data);
    } catch (err) {
      console.error("Error fetching history:", err);
      setError(err.message || "Failed to load history");
    } finally {
      setLoading(false);
    }
  };

  const handleTakeQuiz = (quiz) => {
    navigate(`/quiz/${quiz.id}`);
  };

  if (loading) return <Loader />;
  if (error) return <p className="error">{error}</p>;

  return (
    <div className="history-tab-container">
      <HistoryTable data={history} onTakeQuiz={handleTakeQuiz} />
    </div>
  );
}

export default HistoryTab;
