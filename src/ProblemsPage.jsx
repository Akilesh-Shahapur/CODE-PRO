import { useState } from "react";
import Navigation from "./Navigation";
import { sampleProblems } from "./problemsData";
function ProblemsPage({
  problems = [],
  onSelectProblem,
  solvedProblems = [],
  onOpenProfile,
  onOpenAICoach
}) {
  const [search, setSearch] = useState("");
  const [topic, setTopic] = useState("All Topics");
  const [difficulty, setDifficulty] = useState("All");

  const topics = [
  "All Topics",
  "Arrays",
  "Strings",
  "Linked Lists",
  "Stacks and Queues",
  "Trees",
  "Graphs",
  "Sorting",
  "Searching",
  "Dynamic Programming",
  "Greedy Algorithms"
];

const allProblems = [...problems, ...sampleProblems];

const filteredProblems = allProblems.filter((problem) => {
  const matchesSearch = problem.title
    .toLowerCase()
    .includes(search.toLowerCase());

  const matchesTopic =
    topic === "All Topics" || problem.topic === topic;

  const matchesDifficulty =
    difficulty === "All" || problem.difficulty === difficulty;

  return matchesSearch && matchesTopic && matchesDifficulty;
});


  return (
    <div className="problems-page">
      <style>{`
        * {
          box-sizing: border-box;
        }

        .problems-page {
          min-height: 100vh;
          background: #111113;
          color: #f5f5f5;
          font-family: Arial, sans-serif;
        }

        .top-navbar {
          height: 65px;
          background: #1c1c1f;
          border-bottom: 1px solid #303034;
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 0 35px;
          position: sticky;
          top: 0;
          z-index: 10;
        }

        .brand {
          color: #f4bd32;
          font-size: 23px;
          font-weight: bold;
        }

        .nav-links {
          display: flex;
          gap: 32px;
          align-items: center;
        }

        .nav-links a {
          color: #aaa;
          text-decoration: none;
          font-size: 14px;
          cursor: pointer;
          padding: 23px 0;
        }

        .nav-links a.active {
          color: #f4bd32;
          border-bottom: 2px solid #f4bd32;
        }

        .profile {
          color: #ddd;
          font-size: 14px;
        }

        .problems-container {
          max-width: 1250px;
          margin: auto;
          padding: 35px 25px;
        }

        .page-heading {
          font-size: 28px;
          margin-bottom: 8px;
        }

        .page-subtitle {
          color: #888;
          margin-bottom: 30px;
          font-size: 14px;
        }

        .topic-heading {
          font-size: 14px;
          color: #aaa;
          margin-bottom: 15px;
        }

        .topic-list {
          display: flex;
          gap: 12px;
          overflow-x: auto;
          padding-bottom: 20px;
          border-bottom: 1px solid #303034;
        }

        .topic-button {
          background: #222226;
          color: #ccc;
          border: 1px solid #333;
          border-radius: 25px;
          padding: 11px 19px;
          white-space: nowrap;
          cursor: pointer;
          transition: 0.2s;
        }

        .topic-button:hover,
        .topic-button.selected {
          background: #f4bd32;
          color: #111;
          border-color: #f4bd32;
        }

        .filter-area {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 15px;
          margin: 25px 0;
          flex-wrap: wrap;
        }

        .search-box {
          background: #202024;
          border: 1px solid #39393e;
          border-radius: 10px;
          padding: 13px 16px;
          width: 350px;
          max-width: 100%;
          color: white;
          outline: none;
          font-size: 14px;
        }

        .search-box:focus {
          border-color: #f4bd32;
        }

        .difficulty-filter {
          background: #202024;
          color: white;
          border: 1px solid #39393e;
          border-radius: 8px;
          padding: 12px;
          outline: none;
        }

        .problem-count {
          color: #999;
          font-size: 13px;
        }

        .problem-table {
          width: 100%;
          border-collapse: collapse;
        }

        .problem-table th {
          text-align: left;
          color: #888;
          font-size: 13px;
          font-weight: normal;
          padding: 15px;
          border-bottom: 1px solid #333;
        }

        .problem-table td {
          padding: 17px 15px;
          border-bottom: 1px solid #28282c;
          font-size: 14px;
        }

        .problem-table tbody tr {
          cursor: pointer;
          transition: 0.2s;
        }

        .problem-table tbody tr:hover {
          background: #242428;
        }

        .difficulty-easy {
          color: #32c98b;
        }

        .difficulty-medium {
          color: #f4bd32;
        }

        .difficulty-hard {
          color: #ff6868;
        }

        .empty-state {
          text-align: center;
          padding: 85px 20px;
          background: #1c1c20;
          border: 1px solid #303034;
          border-radius: 12px;
          margin-top: 15px;
        }

        .empty-icon {
          font-size: 45px;
          margin-bottom: 15px;
        }

        .empty-state h3 {
          font-size: 20px;
          margin-bottom: 10px;
        }

        .empty-state p {
          color: #888;
          font-size: 14px;
        }

        @media (max-width: 700px) {
          .top-navbar {
            padding: 0 15px;
          }

          .nav-links {
            gap: 12px;
          }

          .nav-links a {
            font-size: 11px;
          }

         .profile {
  display: flex !important;
  width: 60px !important;
  height: 60px !important;
  min-width: 60px !important;
  border-radius: 50% !important;
  align-items: center !important;
  justify-content: center !important;
  font-size: 32px !important;
  background: #d4af37 !important;
  color: #111 !important;
  border: none !important;
  padding: 0 !important;
  cursor: pointer;
}

          .problems-container {
            padding: 25px 15px;
          }
        }
      `}</style>
      {/* NAVIGATION */}
<header className="top-navbar">
  <div className="brand">⚡ Code pro</div>

  <Navigation
    activePage="problems"
    onNavigate={(target) => {
      if (target === "ai-coach") {
        onOpenAICoach();
      }
    }}
  />

  <button
    type="button"
    className="profile"
    onClick={() => onOpenProfile(allProblems)}
    title="My Profile"
    style={{
      width: "45px",
      height: "45px",
      minWidth: "45px",
      borderRadius: "50%",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      fontSize: "30px",
      backgroundColor: "#ffffff",
      color: "#111",
      border: "none",
      padding: 0,
      cursor: "pointer"
    }}
  >
    👤
  </button>
</header>


      {/* MAIN CONTENT */}
      <main className="problems-container">

        <h1 className="page-heading">Problems</h1>

        <p className="page-subtitle">
          Practice DSA, improve your logic and track your progress.
        </p>

        {/* TOPICS */}
        <p className="topic-heading">Explore Topics</p>

        <div className="topic-list">
          {topics.map((item) => (
            <button
              key={item}
              className={`topic-button ${
                topic === item ? "selected" : ""
              }`}
              onClick={() => setTopic(item)}
            >
              {item}
            </button>
          ))}
        </div>

        {/* SEARCH AND FILTER */}
        <div className="filter-area">

          <input
            className="search-box"
            type="text"
            placeholder="⌕  Search questions..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

          <select
            className="difficulty-filter"
            value={difficulty}
            onChange={(e) => setDifficulty(e.target.value)}
          >
            <option value="All">All Difficulties</option>
            <option value="Easy">Easy</option>
            <option value="Medium">Medium</option>
            <option value="Hard">Hard</option>
          </select>

          <span className="problem-count">
            {filteredProblems.length} Problems
          </span>

        </div>

        {/* PROBLEM LIST */}
        {filteredProblems.length > 0 ? (

          <table className="problem-table">
            <thead>
              <tr>
                <th>Status</th>
                <th>Problem</th>
                <th>Topic</th>
                <th>Difficulty</th>
              </tr>
            </thead>

            <tbody>
              {filteredProblems.map((problem) => (
                <tr
                  key={problem.id}
                  onClick={() => onSelectProblem?.(problem)}
                >
<td>
  {solvedProblems.includes(Number(problem.id)) || problem.solved ? (
    <span style={{ color: "#32c98b", fontWeight: "bold" }}>
      ✓ Solved
    </span>
  ) : (
    <span style={{ color: "#999" }}>
      ○ Unsolved
    </span>
  )}
</td>
                  <td>{problem.title}</td>
                  <td>{problem.topic}</td>
                  <td className={
                    `difficulty-${problem.difficulty.toLowerCase()}`
                  }>
                    {problem.difficulty}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

        ) : (

          <div className="empty-state">
            <div className="empty-icon">⚡</div>

            <h3>No problems added yet</h3>

            <p>
              Your DSA questions will appear here.
              We will connect this section to MySQL later.
            </p>
          </div>

        )}

      </main>
    </div>
  );
}

export default ProblemsPage;
