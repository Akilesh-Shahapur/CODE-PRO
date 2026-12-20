import React from "react";
import "./Navigation.css";

function Navigation({ activePage, onNavigate }) {
  return (
    <nav className="main-navigation">
      <div
        className={`nav-item ${activePage === "problems" ? "active" : ""}`}
        onClick={() => onNavigate("problems")}
      >
        Problems
      </div>

      <div
        className={`nav-item ${activePage === "ai-coach" ? "active" : ""}`}
        onClick={() => onNavigate("ai-coach")}
      >
        AI Coach
      </div>

      <div
        className={`nav-indicator ${
          activePage === "ai-coach" ? "slide-right" : ""
        }`}
      />
    </nav>
  );
}

export default Navigation;