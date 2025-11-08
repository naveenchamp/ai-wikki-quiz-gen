import React from "react";
import { MdOutlineFolderDelete } from "react-icons/md";

function HistoryTable({ data, onTakeQuiz }) {
  if (!data || !data.length) {
    return <p className="empty">No quizzes generated yet. Generate your first quiz!</p>;
  }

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
          {data.map((quiz) => (
            <tr key={quiz.id}>
              <td>{new Date(quiz.date_generated).toLocaleDateString()}</td>
              <td className="title-cell">{quiz.title}</td>
              <td className="url-cell">
                <a href={quiz.url} target="_blank" rel="noopener noreferrer" className="url-link">
                  {quiz.url.length > 50 ? quiz.url.substring(0, 50) + '...' : quiz.url}
                </a>
              </td>
              <td>
                <button className="take-btn" onClick={() => onTakeQuiz(quiz)}>
                  Take Quiz
                </button>
                                    <MdOutlineFolderDelete
                                        size={26}
                                        className="delete-icon"
                                        onClick={() => this.handleDelete(item.id)}
                                        title="Delete Quiz"
                                      />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default HistoryTable;
