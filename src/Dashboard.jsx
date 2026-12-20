
import React from "react";
import "./Dashboard.css";

function Dashboard({ solvedProblems = [], onStartPractising }) {
  const totalProblems = 100;
  const solvedCount = solvedProblems.length;
  const progress = Math.round(
    (solvedCount / totalProblems) * 100
  );

  return (
    <div className="dashboard">
      <header className="dashboard-header">
        <div>
          <h1>Dashboard</h1>
          <p>Welcome back! Here's your coding overview.</p>
        </div>
      </header>

      <div className="dashboard-stats">
        <div className="stat-card">
          <h3>Total Problems</h3>
          <h2>{totalProblems}</h2>
        </div>

        <div className="stat-card">
          <h3>Solved Problems</h3>
          <h2>{solvedCount}</h2>
        </div>

        <div className="stat-card">
          <h3>Completion Rate</h3>
          <h2>{progress}%</h2>
        </div>

        <div className="stat-card">
          <h3>Day Streak</h3>
          <h2>0</h2>
        </div>
      </div>

      <section className="dashboard-panel">
        <h2>DSA Progress</h2>
        <div className="progress-track">
          <div
            className="progress-fill"
            style={{ width: `${progress}%` }}
          />
        </div>
        <p>{solvedCount} of {totalProblems} problems solved</p>
      </section>

      <button
        className="dashboard-practice-btn"
        onClick={onStartPractising}
      >
        Start Practising
      </button>
    </div>
  );
}

export default Dashboard;
