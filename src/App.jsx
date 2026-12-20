import { useEffect, useState } from "react";

import WelcomePage from "./WelcomePage";
import AuthPage from "./AuthPage";
import ForgotPassword from "./ForgotPassword";
import ProblemsPage from "./ProblemsPage";
import Workspace from "./Workspace";
import ProfilePage from "./ProfilePage";
import AICoach from "./AICoach";
import { sampleProblems } from "./problemsData";

const USER_STORAGE_KEY = "codepro_user";
const PAGE_STORAGE_KEY = "codepro_page";
const RESTORABLE_PAGES = new Set(["problems", "profile", "ai-coach"]);

function solvedStorageKey(userId) {
  return userId ? `codepro_solved_${userId}` : "codepro_solved_guest";
}

function activityStorageKey(userId) {
  return userId ? `codepro_activity_${userId}` : "codepro_activity_guest";
}

function activeDaysStorageKey(userId) {
  return userId ? `codepro_active_days_${userId}` : "codepro_active_days_guest";
}

function loadStoredActiveDays(userId) {
  try {
    const raw = localStorage.getItem(activeDaysStorageKey(userId));
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed)
      ? [...new Set(parsed.filter((d) => typeof d === "string" && /^\d{4}-\d{2}-\d{2}$/.test(d)))]
      : [];
  } catch {
    return [];
  }
}

function loadStoredUser() {
  try {
    const raw = localStorage.getItem(USER_STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function loadStoredSolved(userId) {
  try {
    const raw = localStorage.getItem(solvedStorageKey(userId));
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? [...new Set(parsed.map(Number).filter(Boolean))] : [];
  } catch {
    return [];
  }
}

function loadStoredActivity(userId) {
  try {
    const raw = localStorage.getItem(activityStorageKey(userId));
    const parsed = raw ? JSON.parse(raw) : {};
    return parsed && typeof parsed === "object" && !Array.isArray(parsed) ? parsed : {};
  } catch {
    return {};
  }
}

function loadInitialPage(user) {
  if (!user) return "welcome";
  const saved = localStorage.getItem(PAGE_STORAGE_KEY);
  return RESTORABLE_PAGES.has(saved) ? saved : "problems";
}

function getTodayKey() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function App() {
  const [currentUser, setCurrentUser] = useState(loadStoredUser);
  const [page, setPage] = useState(() => loadInitialPage(currentUser));
  const [selectedProblem, setSelectedProblem] = useState(null);
  const [solvedProblems, setSolvedProblems] = useState(() => loadStoredSolved(currentUser?.id));
  const [solvedActivity, setSolvedActivity] = useState(() => loadStoredActivity(currentUser?.id));
  const [activeDays, setActiveDays] = useState(() => {
    const stored = loadStoredActiveDays(currentUser?.id);
    if (!currentUser?.id) return stored;
    const today = getTodayKey();
    return stored.includes(today) ? stored : [...stored, today];
  });
  const [allProblems, setAllProblems] = useState(sampleProblems);

  useEffect(() => {
    if (currentUser && RESTORABLE_PAGES.has(page)) {
      localStorage.setItem(PAGE_STORAGE_KEY, page);
    }
  }, [currentUser, page]);

  useEffect(() => {
    try {
      localStorage.setItem(solvedStorageKey(currentUser?.id), JSON.stringify(solvedProblems));
    } catch {
      // Ignore storage quota errors
    }
  }, [currentUser?.id, solvedProblems]);

  useEffect(() => {
    try {
      localStorage.setItem(activityStorageKey(currentUser?.id), JSON.stringify(solvedActivity));
    } catch {
      // Ignore storage quota errors
    }
  }, [currentUser?.id, solvedActivity]);

  useEffect(() => {
    try {
      localStorage.setItem(activeDaysStorageKey(currentUser?.id), JSON.stringify(activeDays));
    } catch {
      // Ignore storage quota errors
    }
  }, [currentUser?.id, activeDays]);

  // Save today as an active day in the backend when logged in
  useEffect(() => {
    if (!currentUser?.id) return;
    const today = getTodayKey();

    fetch("http://localhost:5001/activity", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ user_id: currentUser.id, date: today })
    }).catch((error) => {
      console.error("Error saving active day:", error);
    });
  }, [currentUser?.id]);

  // Merge solved problems and daily activity from the backend on login, refresh, and profile view
  useEffect(() => {
    if (!currentUser?.id) return;
    let active = true;

    fetch(`http://localhost:5001/solved/${currentUser.id}`)
      .then((res) => (res.ok ? res.json() : []))
      .then((solved) => {
        if (active && Array.isArray(solved)) {
          const normalized = solved.map(Number).filter(Boolean);
          setSolvedProblems((prev) => [...new Set([...prev, ...normalized])]);
        }
      })
      .catch((error) => {
        console.error("Error loading solved problems:", error);
      });

    fetch(`http://localhost:5001/solved-activity/${currentUser.id}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!active || !data) return;

        if (data.activity && typeof data.activity === "object") {
          setSolvedActivity((prev) => {
            const merged = { ...prev };
            for (const [day, count] of Object.entries(data.activity)) {
              merged[day] = Math.max(Number(merged[day] || 0), Number(count || 0));
            }
            return merged;
          });
        }

        if (Array.isArray(data.activeDays)) {
          setActiveDays((prev) => [...new Set([...prev, ...data.activeDays])].sort());
        }
      })
      .catch((error) => {
        console.error("Error loading solved activity:", error);
      });

    return () => {
      active = false;
    };
  }, [currentUser?.id, page]);

  const handleSolved = (problemId, meta = {}) => {
    const id = Number(problemId);
    if (!id) return;

    const alreadySolved = solvedProblems.includes(id);
    const today = getTodayKey();
    const nextSolved = alreadySolved ? solvedProblems : [...solvedProblems, id];
    const nextActivity = {
      ...solvedActivity,
      [today]: alreadySolved
        ? Math.max(Number(solvedActivity[today] || 0), 1)
        : Number(solvedActivity[today] || 0) + 1
    };

    const nextActiveDays = activeDays.includes(today)
      ? activeDays
      : [...activeDays, today].sort();

    if (!alreadySolved) {
      setSolvedProblems(nextSolved);
    }
    setSolvedActivity(nextActivity);
    setActiveDays(nextActiveDays);

    // Write immediately so going back or refreshing right away never loses it
    try {
      localStorage.setItem(solvedStorageKey(currentUser?.id), JSON.stringify(nextSolved));
      localStorage.setItem(activityStorageKey(currentUser?.id), JSON.stringify(nextActivity));
      localStorage.setItem(activeDaysStorageKey(currentUser?.id), JSON.stringify(nextActiveDays));
    } catch {
      // Ignore storage quota errors
    }

    if (currentUser?.id) {
      fetch("http://localhost:5001/solved", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          user_id: currentUser.id,
          problem_id: id,
          language: meta.language || "python",
          code: meta.code || ""
        })
      }).catch((error) => {
        console.error("Error saving solved problem:", error);
      });
    }
  };

  const handleLogout = () => {
    localStorage.removeItem(USER_STORAGE_KEY);
    localStorage.removeItem(PAGE_STORAGE_KEY);
    setCurrentUser(null);
    setSolvedProblems([]);
    setSolvedActivity({});
    setActiveDays([]);
    setAllProblems(sampleProblems);
    setPage("auth");
  };

  // Welcome Page
  if (page === "welcome") {
    return <WelcomePage onContinue={() => setPage("auth")} />;
  }

  // Forgot Password
  if (page === "forgot") {
    return <ForgotPassword onBack={() => setPage("auth")} />;
  }

  // Profile Page
  if (page === "profile") {
    return (
      <ProfilePage
        solvedProblems={solvedProblems}
        allProblems={allProblems}
        activityMap={solvedActivity}
        activeDays={activeDays}
        user={currentUser}
        onBack={() => setPage("problems")}
        onLogout={handleLogout}
      />
    );
  }

  // Problems Page
  if (page === "problems") {
    return (
      <ProblemsPage
        solvedProblems={solvedProblems}
        onOpenAICoach={() => setPage("ai-coach")}
        onOpenProfile={(problemList) => {
          if (problemList?.length) setAllProblems(problemList);
          setPage("profile");
        }}
        onSelectProblem={(problem) => {
          setSelectedProblem(problem);
          setPage("workspace");
        }}
      />
    );
  }

  // Workspace Page
  if (page === "workspace") {
    return (
      <Workspace
        key={selectedProblem?.id || "none"}
        problem={selectedProblem}
        userId={currentUser?.id}
        isSolved={Boolean(
          selectedProblem && solvedProblems.includes(Number(selectedProblem.id))
        )}
        onBack={() => setPage("problems")}
        onSolved={handleSolved}
      />
    );
  }

  // AI Coach Page
  if (page === "ai-coach") {
    return (
      <AICoach
        key={currentUser?.id || "guest"}
        userId={currentUser?.id}
        onNavigate={setPage}
      />
    );
  }

  // Login Page
  return (
    <AuthPage
      onForgotPassword={() => setPage("forgot")}
      onLogin={(user) => {
        const today = getTodayKey();
        const storedDays = loadStoredActiveDays(user.id);
        const nextDays = storedDays.includes(today)
          ? storedDays
          : [...storedDays, today].sort();

        localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(user));
        localStorage.setItem(activeDaysStorageKey(user.id), JSON.stringify(nextDays));
        setSolvedProblems(loadStoredSolved(user.id));
        setSolvedActivity(loadStoredActivity(user.id));
        setActiveDays(nextDays);
        setCurrentUser(user);
        setPage("problems");
      }}
    />
  );
}

export default App;