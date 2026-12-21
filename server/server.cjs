
const path = require("path");
const express = require("express");
const { GoogleGenAI } = require("@google/genai");
const cors = require("cors");
const nodemailer = require("nodemailer");
const bcrypt = require("bcryptjs");
require("dotenv").config({ path: path.resolve(__dirname, "../.env") });
const db = require("./db.cjs");
const app = express();
const genAI = process.env.GEMINI_API_KEY
  ? new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY })
  : null;

db.getConnection()
  .then((connection) => {
    console.log("MySQL connected successfully!");
    connection.release();
    return Promise.all([
      ensureUsersTable(),
      ensureAIChatTable(),
      ensureSubmissionsTable(),
      ensureUserActivityTable()
    ]);
  })
  .catch((error) => {
    console.log("MySQL connection failed:", error.message);
  });

let usersTableReady = false;

async function ensureUsersTable() {
  if (usersTableReady) return;
  await db.query(`
    CREATE TABLE IF NOT EXISTS users (
      id INT AUTO_INCREMENT PRIMARY KEY,
      full_name VARCHAR(150) NOT NULL,
      email VARCHAR(255) NOT NULL UNIQUE,
      password VARCHAR(255) NOT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
  `);
  usersTableReady = true;
}

let userActivityTableReady = false;

async function ensureUserActivityTable() {
  if (userActivityTableReady) return;
  await db.query(`
    CREATE TABLE IF NOT EXISTS user_activity (
      user_id INT NOT NULL,
      activity_date DATE NOT NULL,
      PRIMARY KEY (user_id, activity_date)
    )
  `);
  userActivityTableReady = true;
}

async function recordUserActivity(userId, dateKey) {
  const parsedUserId = Number(userId);
  if (!Number.isInteger(parsedUserId) || parsedUserId <= 0) return false;
  await ensureUserActivityTable();

  if (typeof dateKey === "string" && /^\d{4}-\d{2}-\d{2}$/.test(dateKey)) {
    await db.execute(
      "INSERT IGNORE INTO user_activity (user_id, activity_date) VALUES (?, ?)",
      [parsedUserId, dateKey]
    );
  } else {
    await db.execute(
      "INSERT IGNORE INTO user_activity (user_id, activity_date) VALUES (?, CURDATE())",
      [parsedUserId]
    );
  }
  return true;
}

let submissionsTableReady = false;

async function ensureSubmissionsTable() {
  if (submissionsTableReady) return;
  await db.query(`
    CREATE TABLE IF NOT EXISTS submissions (
      id INT AUTO_INCREMENT PRIMARY KEY,
      user_id INT NOT NULL,
      problem_id INT NOT NULL,
      language VARCHAR(30) NOT NULL,
      code MEDIUMTEXT,
      status VARCHAR(30) NOT NULL,
      submitted_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      INDEX idx_submissions_user_status (user_id, status),
      INDEX idx_submissions_user_problem (user_id, problem_id)
    )
  `);
  submissionsTableReady = true;
}

function outputsMatch(actual, expected) {
  const clean = (val) =>
    String(val || "")
      .trim()
      .replace(/^["']|["']$/g, "")
      .toLowerCase()
      .replace(/\s+/g, "");

  const a = clean(actual);
  const e = clean(expected);
  if (!a || !e) return false;
  if (a === e) return true;

  if (!Number.isNaN(Number(a)) && !Number.isNaN(Number(e)) && Number(a) === Number(e)) {
    return true;
  }

  const stripBrackets = (val) =>
    String(val || "")
      .trim()
      .replace(/^\[|\]$/g, "")
      .replace(/,/g, " ")
      .toLowerCase()
      .replace(/\s+/g, " ")
      .trim();

  return stripBrackets(actual) === stripBrackets(expected);
}

async function saveAcceptedSubmission({ userId, problemId, language = "python", code = "" }) {
  const parsedUserId = Number(userId);
  const parsedProblemId = Number(problemId);
  if (!Number.isInteger(parsedUserId) || parsedUserId <= 0 || !Number.isInteger(parsedProblemId) || parsedProblemId <= 0) {
    return false;
  }

  await ensureSubmissionsTable();
  const [existing] = await db.execute(
    "SELECT id FROM submissions WHERE user_id = ? AND problem_id = ? AND status = 'Accepted' AND DATE(submitted_at) = CURDATE() LIMIT 1",
    [parsedUserId, parsedProblemId]
  );

  if (existing.length === 0) {
    await db.execute(
      `INSERT INTO submissions
       (user_id, problem_id, language, code, status, submitted_at)
       VALUES (?, ?, ?, ?, 'Accepted', NOW())`,
      [parsedUserId, parsedProblemId, language, code]
    );
  } else {
    await db.execute(
      `UPDATE submissions
       SET language = ?, code = ?, submitted_at = NOW()
       WHERE id = ?`,
      [language, code, existing[0].id]
    );
  }
  await recordUserActivity(parsedUserId);
  return true;
}

const allowedOrigins = (process.env.CORS_ORIGIN || process.env.FRONTEND_URL || "")
  .split(",")
  .map((origin) => origin.trim().replace(/\/+$/, ""))
  .filter(Boolean);

app.use(
  cors({
    origin(origin, callback) {
      // Allow non-browser requests (curl, health checks) and all origins when not restricted
      if (!origin || allowedOrigins.length === 0) {
        return callback(null, true);
      }
      const normalized = origin.replace(/\/+$/, "");
      if (allowedOrigins.includes(normalized)) {
        return callback(null, true);
      }
      return callback(new Error("Origin not allowed by CORS"));
    }
  })
);
app.use(express.json({ limit: "2mb" }));
// Code execution runner config (Godbolt primary, Judge0 & Wandbox fallbacks)
const JUDGE0_API_URL = (process.env.JUDGE0_API_URL || "https://ce.judge0.com").replace(/\/+$/, "");
const LANGUAGE_IDS = {
  python: 71,
  c: 50,
  cpp: 54
};
const GODBOLT_COMPILERS = {
  python: "python312",
  c: "cg132",
  cpp: "g132"
};
const WANDBOX_COMPILERS = {
  python: "cpython-3.12.16",
  c: "gcc-13.2.0-c",
  cpp: "gcc-13.2.0"
};

function stripAnsi(text) {
  return String(text || "").replace(/\u001b\[[0-9;]*[a-zA-Z]/g, "");
}

function linesToText(lines) {
  if (!Array.isArray(lines)) return "";
  return stripAnsi(lines.map((line) => line?.text ?? "").join("\n"));
}

async function runWithGodbolt(code, language, stdin) {
  const compiler = GODBOLT_COMPILERS[language];
  const response = await fetch(
    `https://godbolt.org/api/compiler/${compiler}/compile`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Accept": "application/json"
      },
      body: JSON.stringify({
        source: code,
        options: {
          userArguments: "",
          executeParameters: { args: "", stdin },
          compilerOptions: { executorRequest: true },
          filters: { execute: true }
        }
      }),
      signal: AbortSignal.timeout(15000)
    }
  );

  const raw = await response.text();
  let data;
  try {
    data = JSON.parse(raw);
  } catch {
    throw new Error(`Godbolt returned non-JSON response (HTTP ${response.status})`);
  }

  if (!response.ok) {
    throw new Error(data?.message || `Godbolt failed with HTTP ${response.status}`);
  }

  const stdout = linesToText(data.stdout);
  const stderr = linesToText(data.stderr);
  const compileOutput = linesToText(data.buildResult?.stderr);

  if (!data.didExecute) {
    return {
      stdout: "",
      stderr: "",
      compile_output: compileOutput || stderr || "Compilation failed.",
      status: { id: 6, description: "Compilation Error" }
    };
  }

  if (data.code === 0) {
    return {
      stdout,
      stderr,
      compile_output: "",
      status: { id: 3, description: "Accepted" }
    };
  }

  return {
    stdout,
    stderr: stderr || `Program exited with code ${data.code}`,
    compile_output: "",
    status: { id: 11, description: "Runtime Error" }
  };
}

async function runWithJudge0(code, language, stdin) {
  const response = await fetch(
    `${JUDGE0_API_URL}/submissions?base64_encoded=false&wait=true`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        source_code: code,
        language_id: LANGUAGE_IDS[language],
        stdin
      }),
      signal: AbortSignal.timeout(8000)
    }
  );

  const raw = await response.text();
  let result;
  try {
    result = JSON.parse(raw);
  } catch {
    throw new Error(`Judge0 returned non-JSON response (HTTP ${response.status})`);
  }

  if (!response.ok) {
    throw new Error(result?.message || `Judge0 failed with HTTP ${response.status}`);
  }

  return result;
}

async function runWithWandbox(code, language, stdin) {
  const response = await fetch("https://wandbox.org/api/compile.json", {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      compiler: WANDBOX_COMPILERS[language],
      code,
      stdin
    }),
    signal: AbortSignal.timeout(15000)
  });

  const raw = await response.text();
  let data;
  try {
    data = JSON.parse(raw);
  } catch {
    throw new Error(`Wandbox returned non-JSON response (HTTP ${response.status})`);
  }

  if (!response.ok) {
    throw new Error(data?.message || `Wandbox failed with HTTP ${response.status}`);
  }

  const combinedErr = `${data.program_error || ""}\n${data.compiler_error || ""}`;
  if (combinedErr.includes("OCI runtime error")) {
    throw new Error("Wandbox runner is overloaded");
  }

  const exitOk = String(data.status) === "0";
  const hasCompileError = Boolean(data.compiler_error) && !exitOk;
  const status = hasCompileError
    ? { id: 6, description: "Compilation Error" }
    : exitOk
      ? { id: 3, description: "Accepted" }
      : {
          id: 11,
          description: data.signal ? `Runtime Error (${data.signal})` : "Runtime Error"
        };

  return {
    stdout: data.program_output || "",
    stderr: data.program_error || "",
    compile_output: data.compiler_error || "",
    status
  };
}

// Execute code (tries Godbolt first, falls back to Judge0 then Wandbox)
app.post("/run", async (req, res) => {
  try {
    const { code, language, stdin = "" } = req.body;

    if (!code || !LANGUAGE_IDS[language]) {
      return res.status(400).json({
        message: "Code and a valid language are required"
      });
    }

    const runners = [
      { name: "Godbolt", fn: runWithGodbolt },
      { name: "Judge0", fn: runWithJudge0 },
      { name: "Wandbox", fn: runWithWandbox }
    ];

    let result = null;
    let lastError = null;
    for (const runner of runners) {
      try {
        result = await runner.fn(code, language, stdin);
        break;
      } catch (err) {
        lastError = err;
        console.warn(`${runner.name} unavailable:`, err.message);
      }
    }

    if (!result) {
      throw lastError || new Error("All code execution runners failed");
    }

    // Save Accepted submission when output matches expected_output
    if (
      result.status?.id === 3 &&
      req.body.user_id &&
      req.body.problem_id &&
      outputsMatch(result.stdout, req.body.expected_output)
    ) {
      try {
        await saveAcceptedSubmission({
          userId: req.body.user_id,
          problemId: req.body.problem_id,
          language,
          code
        });
      } catch (dbError) {
        console.error("Submission saving failed:", dbError.message);
      }
    }

    res.json(result);

  } catch (error) {
    console.error("Code execution error:", error.message || error);

    res.status(502).json({
      message: "Code execution service is temporarily unavailable. Please try again."
    });
  }
});

// Explicitly save a solved problem for a user (idempotent)
app.post("/solved", async (req, res) => {
  try {
    const { user_id, problem_id, language = "python", code = "" } = req.body;
    const saved = await saveAcceptedSubmission({
      userId: user_id,
      problemId: problem_id,
      language,
      code
    });

    if (!saved) {
      return res.status(400).json({
        message: "Valid user_id and problem_id are required"
      });
    }

    res.json({ saved: true, problem_id: Number(problem_id) });
  } catch (error) {
    console.error("Error saving solved problem:", error.message);
    res.status(500).json({
      message: "Failed to save solved problem"
    });
  }
});

// Get saved accepted code for a user and problem (latest per language)
app.get("/submission/:userId/:problemId", async (req, res) => {
  try {
    const userId = Number(req.params.userId);
    const problemId = Number(req.params.problemId);
    if (
      !Number.isInteger(userId) ||
      userId <= 0 ||
      !Number.isInteger(problemId) ||
      problemId <= 0
    ) {
      return res.status(400).json({ message: "Valid user ID and problem ID are required" });
    }

    await ensureSubmissionsTable();
    const [rows] = await db.execute(
      `SELECT language, code
       FROM submissions
       WHERE user_id = ? AND problem_id = ? AND status = 'Accepted'
       ORDER BY submitted_at DESC, id DESC`,
      [userId, problemId]
    );

    const byLanguage = {};
    for (const row of rows) {
      if (row.language && !byLanguage[row.language] && typeof row.code === "string") {
        byLanguage[row.language] = row.code;
      }
    }

    res.json({
      latestLanguage: rows[0]?.language || null,
      byLanguage
    });
  } catch (error) {
    console.error("Error fetching saved code:", error.message);
    res.status(500).json({ message: "Failed to fetch saved code" });
  }
});

// Get solved problems for a user
app.get("/solved/:userId", async (req, res) => {
  try {
    const userId = Number(req.params.userId);
    if (!Number.isInteger(userId) || userId <= 0) {
      return res.status(400).json({ message: "Valid user ID is required" });
    }

    await ensureSubmissionsTable();
    const [rows] = await db.execute(
      "SELECT DISTINCT problem_id FROM submissions WHERE user_id = ? AND status = 'Accepted'",
      [userId]
    );

    res.json(rows.map((row) => Number(row.problem_id)));
  } catch (error) {
    console.error("Error fetching solved problems:", error.message);
    res.status(500).json({
      message: "Failed to fetch solved problems"
    });
  }
});

// Record an active day for a user (idempotent)
app.post("/activity", async (req, res) => {
  try {
    const { user_id, date } = req.body;
    const saved = await recordUserActivity(user_id, date);
    if (!saved) {
      return res.status(400).json({ message: "Valid user_id is required" });
    }
    res.json({ saved: true });
  } catch (error) {
    console.error("Error saving active day:", error.message);
    res.status(500).json({ message: "Failed to save active day" });
  }
});

// Get daily accepted submission counts and saved active days for the profile heatmap
app.get("/solved-activity/:userId", async (req, res) => {
  try {
    const userId = Number(req.params.userId);
    if (!Number.isInteger(userId) || userId <= 0) {
      return res.status(400).json({ message: "Valid user ID is required" });
    }

    await Promise.all([ensureSubmissionsTable(), ensureUserActivityTable()]);
    const [submissionRows] = await db.execute(
      `SELECT DATE_FORMAT(submitted_at, '%Y-%m-%d') AS day, COUNT(DISTINCT problem_id) AS count
       FROM submissions
       WHERE user_id = ? AND status = 'Accepted'
       GROUP BY day`,
      [userId]
    );
    const [activeRows] = await db.execute(
      `SELECT DATE_FORMAT(activity_date, '%Y-%m-%d') AS day
       FROM user_activity
       WHERE user_id = ?`,
      [userId]
    );

    const activity = {};
    const activeDaySet = new Set();

    for (const row of submissionRows) {
      if (row.day) {
        activity[row.day] = Number(row.count);
        activeDaySet.add(row.day);
      }
    }
    for (const row of activeRows) {
      if (row.day) activeDaySet.add(row.day);
    }

    res.json({ activity, activeDays: [...activeDaySet].sort() });
  } catch (error) {
    console.error("Error fetching solved activity:", error.message);
    res.status(500).json({
      message: "Failed to fetch solved activity"
    });
  }
});
app.get("/topics", async (req, res) => {
  try {
    const [topics] = await db.query("SELECT * FROM topics");
    res.json(topics);
  } catch (error) {
    console.error("Error fetching topics:", error);
    res.status(500).json({ message: "Failed to fetch topics" });
  }
});

const emailConfigured = Boolean(process.env.EMAIL_USER && process.env.EMAIL_PASS);
const transporter = emailConfigured
  ? nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
      },
    })
  : null;

app.get("/", (req, res) => {
  res.send("Code pro backend is running!");
});

app.get("/health", async (req, res) => {
  try {
    await db.query("SELECT 1");
    res.json({ status: "ok", database: "connected" });
  } catch (error) {
    res.status(503).json({ status: "degraded", database: "disconnected", message: error.message });
  }
});

if (transporter) {
  transporter.verify((error) => {
    if (error) {
      console.log("Gmail connection failed:", error.message);
    } else {
      console.log("Gmail connected successfully!");
    }
  });
}

// Store OTPs and successfully verified emails temporarily
const otpStore = new Map();
const verifiedEmails = new Map();

// Send OTP API
app.post("/send-otp", async (req, res) => {
  try {
    const email = typeof req.body?.email === "string" ? req.body.email.trim().toLowerCase() : "";
    if (!email) {
      return res.status(400).json({ message: "Email is required" });
    }
    if (!transporter) {
      return res.status(503).json({ message: "Email service is not configured on the server" });
    }

    const otp = String(Math.floor(100000 + Math.random() * 900000));
    otpStore.set(email, {
      otp,
      expiresAt: Date.now() + 10 * 60 * 1000
    });

    await transporter.sendMail({
      from: process.env.EMAIL_USER,
      to: email,
      subject: "Code pro Password Reset OTP",
      text: `Your OTP is ${otp}. It expires in 10 minutes.`
    });

    res.json({ message: "OTP sent successfully!" });
  } catch (error) {
    console.error("Send OTP error:", error.message);
    res.status(500).json({ message: "Failed to send OTP" });
  }
});

// Verify OTP API
app.post("/verify-otp", (req, res) => {
  const { email, otp } = req.body;

  if (!email || !otp) {
    return res.status(400).json({
      message: "Email and OTP are required",
    });
  }

  const normalizedEmail = email.trim().toLowerCase();
  const savedOTP = otpStore.get(normalizedEmail);

  if (!savedOTP) {
    return res.status(400).json({
      message: "OTP not found. Please request a new OTP.",
    });
  }

  if (Date.now() > savedOTP.expiresAt) {
    otpStore.delete(normalizedEmail);

    return res.status(400).json({
      message: "OTP expired. Please request a new OTP.",
    });
  }

  if (savedOTP.otp !== String(otp).trim()) {
    return res.status(400).json({
      message: "Incorrect OTP. Please try again.",
    });
  }

  otpStore.delete(normalizedEmail);

  verifiedEmails.set(
    normalizedEmail,
    Date.now() + 10 * 60 * 1000
  );

  res.json({
    message: "OTP verified successfully!",
  });
});


const PORT = process.env.PORT || 5001;
const MAX_HISTORY_MESSAGES = 40;
const AI_SYSTEM_INSTRUCTION = `You are CODE PRO AI, a concise DSA coding assistant.
- Remember and use earlier messages in this conversation.
- Give only what the user asked for: clean code, a brief explanation, and complexity only if relevant.
- Skip filler, greetings, and unnecessary extras.`;

let aiTableReady = false;

async function ensureAIChatTable() {
  if (aiTableReady) return;
  await db.query(`
    CREATE TABLE IF NOT EXISTS ai_coach_messages (
      id INT AUTO_INCREMENT PRIMARY KEY,
      user_id INT NOT NULL,
      role ENUM('user', 'assistant') NOT NULL,
      content MEDIUMTEXT NOT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      INDEX idx_ai_coach_user_created (user_id, created_at)
    )
  `);
  aiTableReady = true;
}

function buildGeminiContents(history, message) {
  const recent = Array.isArray(history) ? history.slice(-MAX_HISTORY_MESSAGES) : [];
  const contents = [];

  for (const item of recent) {
    if (!item || typeof item.text !== "string" || !item.text.trim()) continue;
    const role = item.role === "assistant" || item.role === "model" ? "model" : "user";
    const text = item.text.trim();

    if (contents.length === 0 && role === "model") continue;

    const last = contents[contents.length - 1];
    if (last && last.role === role) {
      last.parts[0].text += `\n\n${text}`;
    } else {
      contents.push({ role, parts: [{ text }] });
    }
  }

  const last = contents[contents.length - 1];
  if (last && last.role === "user") {
    last.parts[0].text += `\n\n${message}`;
  } else {
    contents.push({ role: "user", parts: [{ text: message }] });
  }

  return contents;
}

// Get saved AI Coach chat history for a user
app.get("/ai-coach/history/:userId", async (req, res) => {
  try {
    const userId = Number(req.params.userId);
    if (!Number.isInteger(userId) || userId <= 0) {
      return res.status(400).json({ message: "Valid user ID is required." });
    }

    await ensureAIChatTable();
    const [rows] = await db.execute(
      "SELECT role, content AS text FROM ai_coach_messages WHERE user_id = ? ORDER BY created_at ASC, id ASC",
      [userId]
    );

    res.json({ messages: rows });
  } catch (error) {
    console.error("Failed to load AI Coach history:", error.message);
    res.status(500).json({ message: "Failed to load chat history." });
  }
});

// Clear saved AI Coach chat history for a user
app.delete("/ai-coach/history/:userId", async (req, res) => {
  try {
    const userId = Number(req.params.userId);
    if (!Number.isInteger(userId) || userId <= 0) {
      return res.status(400).json({ message: "Valid user ID is required." });
    }

    await ensureAIChatTable();
    await db.execute("DELETE FROM ai_coach_messages WHERE user_id = ?", [userId]);

    res.json({ message: "Chat history cleared." });
  } catch (error) {
    console.error("Failed to clear AI Coach history:", error.message);
    res.status(500).json({ message: "Failed to clear chat history." });
  }
});

// Gemini AI Coach API
app.post("/ai-coach", async (req, res) => {
  try {
    const { message, history = [], userId } = req.body;
    const trimmedMessage = typeof message === "string" ? message.trim() : "";

    if (!trimmedMessage) {
      return res.status(400).json({
        message: "Please enter a question."
      });
    }

    if (!genAI) {
      return res.status(503).json({
        message: "AI Coach is not configured on the server."
      });
    }

    const response = await genAI.models.generateContent({
      model: "gemini-3.5-flash-lite",
      contents: buildGeminiContents(history, trimmedMessage),
      config: {
        systemInstruction: AI_SYSTEM_INSTRUCTION
      }
    });

    const reply = response.text || "";
    const parsedUserId = Number(userId);

    if (Number.isInteger(parsedUserId) && parsedUserId > 0) {
      try {
        await ensureAIChatTable();
        await db.execute(
          "INSERT INTO ai_coach_messages (user_id, role, content) VALUES (?, 'user', ?), (?, 'assistant', ?)",
          [parsedUserId, trimmedMessage, parsedUserId, reply]
        );
      } catch (dbError) {
        console.error("AI Coach history save failed:", dbError.message);
      }
    }

    res.json({ reply });
  } catch (error) {
    console.error("Gemini API error:", error);

    res.status(500).json({
      message: "AI Coach failed to respond."
    });
  }
});

// USER REGISTRATION API
app.post("/register", async (req, res) => {
  try {
    await ensureUsersTable();
    const { full_name, email, password } = req.body;

    if (!full_name || !email || !password) {
      return res.status(400).json({
        message: "All fields are required"
      });
    }

    if (password.length < 8) {
      return res.status(400).json({
        message: "Password must be at least 8 characters"
      });
    }

    const [existingUsers] = await db.execute(
      "SELECT id FROM users WHERE email = ?",
      [email.trim().toLowerCase()]
    );

    if (existingUsers.length > 0) {
      return res.status(409).json({
        message: "Email already registered"
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    await db.execute(
      "INSERT INTO users (full_name, email, password) VALUES (?, ?, ?)",
      [full_name.trim(), email.trim().toLowerCase(), hashedPassword]
    );

    res.status(201).json({
      message: "Registration successful!"
    });

  } catch (error) {
    console.error("Registration error:", error.message);

    res.status(500).json({
      message: "Registration failed"
    });
  }
});

// USER LOGIN API
app.post("/login", async (req, res) => {
  try {
    await ensureUsersTable();
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        message: "Email and password are required"
      });
    }

    const [users] = await db.execute(
      "SELECT * FROM users WHERE email = ?",
      [email.trim().toLowerCase()]
    );

    if (users.length === 0) {
      return res.status(401).json({
        message: "Email or password is incorrect"
      });
    }

    const user = users[0];

    const passwordMatch = await bcrypt.compare(
      password,
      user.password
    );

    if (!passwordMatch) {
      return res.status(401).json({
        message: "Email or password is incorrect"
      });
    }

    res.json({
      message: "Login successful!",
      user: {
        id: user.id,
        full_name: user.full_name,
        email: user.email
      }
    });

  } catch (error) {
    console.error("Login error:", error.message);

    res.status(500).json({
      message: "Login failed"
    });
  }
});

// JSON error handler (e.g. CORS / malformed JSON body)
app.use((err, req, res, next) => {
  if (err?.message === "Origin not allowed by CORS") {
    return res.status(403).json({ message: err.message });
  }
  if (err?.type === "entity.parse.failed") {
    return res.status(400).json({ message: "Invalid JSON payload" });
  }
  console.error("Unhandled server error:", err?.message || err);
  if (res.headersSent) return next(err);
  res.status(500).json({ message: "Internal server error" });
});

app.listen(PORT, "0.0.0.0", (err) => {
  if (err) {
    console.error(`Failed to start server on port ${PORT}:`, err.message);
    process.exit(1);
  }
  console.log(`Server running on port ${PORT}`);
});

