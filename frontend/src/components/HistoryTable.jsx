import React from "react";
import { MdOutlineFolderDelete } from "react-icons/md";
import "./HistoryTable.css";

export default function HistoryTable({ data, onTakeQuiz, onDeleteQuiz }) {
  if (!data || data.length === 0) {
    return <p className="empty">🚀 No quizzes yet — create your first one!</p>;
  }

  // Sort newest first
  const sortedData = [...data].sort(
    (a, b) => new Date(b.created_at) - new Date(a.created_at)
  );

  return (
    <div className="history-table-wrapper">
      <table className="history-table">
        <thead>
          <tr>
            <th>Date</th>
            <th>Article Title</th>
            <th>URL</th>
            <th>Action</th>
          </tr>
        </thead>
        <tbody>
          {sortedData.map((quiz) => (
            <tr key={quiz.id}>
              <td>{formatDate(quiz.created_at)}</td>
              <td className="title-cell">{quiz.title}</td>
              <td className="url-cell">
                <a
                  href={quiz.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="url-link"
                >
                  {quiz.url?.length > 50
                    ? quiz.url.substring(0, 50) + "..."
                    : quiz.url}
                </a>
              </td>
              <td className="actions-cell">
                <button
                  className="take-btn"
                  onClick={() => onTakeQuiz(quiz)}
                >
                  Take Quiz
                </button>
                <MdOutlineFolderDelete
                  size={24}
                  className="delete-icon"
                  title="Delete Quiz"
                  onClick={() => onDeleteQuiz(quiz.id)}
                />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function formatDate(dateStr) {
  if (!dateStr) return "—";
  const d = new Date(dateStr);
  return isNaN(d.getTime())
    ? "—"
    : d.toLocaleString("en-US", {
        year: "numeric",
        month: "short",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      });
}
