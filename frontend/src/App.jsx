import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, Link, useLocation } from 'react-router-dom';
import GenerateQuizTab from './tabs/GenerateQuizTab';
import HistoryTab from './tabs/HistoryTab';
import QuizDisplay from './components/QuizDisplay';
import './App.css';

function Navigation() {
  const location = useLocation();
  
  return (
    <nav className="tab-bar">
      <Link 
        to="/generate" 
        className={`tab-btn ${location.pathname === '/generate' ? 'active' : ''}`}
      >
        Generate Quiz
      </Link>
      <Link 
        to="/history" 
        className={`tab-btn ${location.pathname === '/history' ? 'active' : ''}`}
      >
        Details
      </Link>
    </nav>
  );
}

function App() {
    return (
      <Router>
        <div className="app-container">
        <header className="app-header">
          <div className="header-left">
            <h1 className="title">AI Wiki Quiz Generator</h1>
          </div>
        </header>
        <Navigation />
        <main className="tab-content">
          <Routes>
            <Route path="/" element={<Navigate to="/generate" replace />} />
            <Route path="/generate" element={<GenerateQuizTab />} />
            <Route path="/history" element={<HistoryTab />} />
            <Route path="/quiz/:quizId" element={<QuizDisplay />} />
          </Routes>
        </main>
        <footer className="footer">
          <p>AI Quiz Generator - Powered by Naveen Reddy Tippasani</p>
        </footer>
        </div>
      </Router>
    );
}

export default App;
