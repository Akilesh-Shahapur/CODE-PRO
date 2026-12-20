import "./ProfilePage.css";

const MONTH_NAMES = [
  "Jan", "Feb", "Mar", "Apr", "May", "Jun",
  "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"
];

function formatDateKey(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function buildHeatmap(activityMap, activeSet) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const year = today.getFullYear();

  const jan1 = new Date(year, 0, 1);
  const dec31 = new Date(year, 11, 31);
  const start = new Date(jan1);
  start.setDate(jan1.getDate() - jan1.getDay());

  const weeks = [];
  const monthLabels = [];
  let lastMonth = -1;
  const cursor = new Date(start);

  while (cursor <= dec31) {
    const weekIdx = weeks.length;
    const days = [];

    for (let d = 0; d < 7; d++) {
      const cellDate = new Date(cursor);
      const inYear = cellDate.getFullYear() === year;
      const isFuture = cellDate > today;
      const key = formatDateKey(cellDate);
      const count = !inYear || isFuture ? 0 : Number(activityMap[key] || 0);
      const isActive = inYear && !isFuture && (activeSet.has(key) || count > 0);

      if (inYear && cellDate.getMonth() !== lastMonth && cellDate.getDate() <= 7) {
        monthLabels.push({ week: weekIdx, label: MONTH_NAMES[cellDate.getMonth()] });
        lastMonth = cellDate.getMonth();
      }

      days.push({ key, count, isActive, hidden: !inYear, isFuture });
      cursor.setDate(cursor.getDate() + 1);
    }

    weeks.push(days);
  }

  return { weeks, monthLabels };
}

function getLevel(count, isActive) {
  if (count >= 3) return 3;
  if (count >= 1) return 2;
  if (isActive) return 1;
  return 0;
}

function ProfilePage({
  solvedProblems = [],
  allProblems = [],
  activityMap = {},
  activeDays = [],
  onBack,
  onLogout,
  user
}) {
  const solvedSet = new Set(solvedProblems.map(Number));
  const totalProblems = allProblems.length || 100;
  const totalSolved = solvedSet.size;

  const difficulties = ["Easy", "Medium", "Hard"].map((label) => {
    const matching = allProblems.filter(
      (problem) => problem.difficulty?.toLowerCase() === label.toLowerCase()
    );
    const solved = matching.filter((problem) =>
      solvedSet.has(Number(problem.id))
    ).length;
    const total = matching.length;
    const percent = total > 0 ? Math.min((solved / total) * 100, 100) : 0;

    return { label, key: label.toLowerCase(), solved, total, percent };
  });

  const progress = Math.min((totalSolved / totalProblems) * 100, 100);
  const radius = 62;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (progress / 100) * circumference;

  const activeSet = new Set([
    ...activeDays,
    ...Object.keys(activityMap).filter((d) => Number(activityMap[d]) > 0)
  ]);
  const { weeks, monthLabels } = buildHeatmap(activityMap, activeSet);
  const totalActiveDays = activeSet.size;
  const initial = user?.full_name?.trim()?.charAt(0)?.toUpperCase();

  return (
    <div className="profile-page">
      <header className="profile-navbar">
        <div className="profile-brand">⚡ Code pro</div>

        <div className="profile-navbar-right">
          <span className="profile-page-label">My Profile</span>
          <button
            type="button"
            className="back-to-problems-btn"
            onClick={onBack}
          >
            ← Back to Problems
          </button>
        </div>
      </header>

      <div className="profile-container">
        <div className="profile-layout">
          <aside className="profile-sidebar">
            <div className="profile-avatar">
              {initial || "👤"}
            </div>

            <h2 className="profile-name">{user?.full_name || "Your Name"}</h2>
            <p className="profile-email">{user?.email || "your@email.com"}</p>

            <div className="profile-divider" />

            <div className="language-section">
              <h3>Languages</h3>
              <div className="language-list">
                <span className="language-pill">Python</span>
                <span className="language-pill">C</span>
                <span className="language-pill">C++</span>
              </div>
            </div>

            <button
              type="button"
              className="logout-btn"
              onClick={onLogout}
            >
              Logout
            </button>
          </aside>

          <main className="profile-content">
            <section className="profile-card progress-card">
              <div className="progress-circle">
                <svg viewBox="0 0 150 150">
                  <circle
                    className="progress-background"
                    cx="75"
                    cy="75"
                    r={radius}
                  />
                  <circle
                    className="progress-value"
                    cx="75"
                    cy="75"
                    r={radius}
                    strokeDasharray={circumference}
                    strokeDashoffset={offset}
                  />
                </svg>

                <div className="progress-text">
                  <span className="progress-count">{totalSolved}</span>
                  <span className="progress-total">/ {totalProblems}</span>
                  <span className="progress-caption">Solved</span>
                </div>
              </div>

              <div className="difficulty-stats">
                {difficulties.map(({ label, key, solved, total, percent }) => (
                  <div key={key} className={`diff-item diff-${key}`}>
                    <div className="diff-header">
                      <span className="diff-label">{label}</span>
                      <span className="diff-numbers">
                        <strong>{solved}</strong>
                        <small> / {total}</small>
                      </span>
                    </div>
                    <div className="diff-bar">
                      <div
                        className="diff-bar-fill"
                        style={{ width: `${percent}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </section>

            <section className="profile-card activity-card">
              <div className="activity-heading">
                <h3>Coding Activity</h3>
                <div className="activity-meta">
                  <span className="activity-total">
                    {totalActiveDays} active {totalActiveDays === 1 ? "day" : "days"} · {totalSolved} solved
                  </span>
                  <div className="activity-legend" aria-hidden="true">
                    <span>Less</span>
                    <span className="activity-box level-0" />
                    <span className="activity-box level-1" />
                    <span className="activity-box level-2" />
                    <span className="activity-box level-3" />
                    <span>More</span>
                  </div>
                </div>
              </div>

              <div className="activity-scroll">
                <div className="activity-inner">
                  <div
                    className="activity-months"
                    style={{ gridTemplateColumns: `repeat(${weeks.length}, minmax(0, 1fr))` }}
                  >
                    {monthLabels.map((item) => (
                      <span
                        key={`${item.label}-${item.week}`}
                        style={{ gridColumn: item.week + 1 }}
                      >
                        {item.label}
                      </span>
                    ))}
                  </div>

                  <div
                    className="activity-grid"
                    style={{ gridTemplateColumns: `repeat(${weeks.length}, minmax(0, 1fr))` }}
                  >
                    {weeks.map((days, weekIdx) => (
                      <div key={weekIdx} className="activity-week">
                        {days.map((day) => (
                          <div
                            key={day.key}
                            className={`activity-box level-${getLevel(day.count, day.isActive)}${
                              day.hidden ? " is-future" : ""
                            }`}
                            title={
                              day.hidden || day.isFuture
                                ? ""
                                : day.count > 0
                                  ? `${day.count} solved on ${day.key}`
                                  : day.isActive
                                    ? `Active on ${day.key}`
                                    : `No activity on ${day.key}`
                            }
                          />
                        ))}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </section>
          </main>
        </div>
      </div>
    </div>
  );
}

export default ProfilePage;
