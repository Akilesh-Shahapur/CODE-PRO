
import { useState } from "react";
import { Form, Button } from "react-bootstrap";
import { API_BASE } from "./config";

function EyeIcon({ visible }) {
  return visible ? (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M17.94 17.94A10.94 10.94 0 0 1 12 20c-7 0-11-8-11-8a21.77 21.77 0 0 1 5.06-5.94" />
      <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a21.8 21.8 0 0 1-2.16 3.19" />
      <path d="M14.12 14.12a3 3 0 1 1-4.24-4.24" />
      <line x1="1" y1="1" x2="23" y2="23" />
    </svg>
  ) : (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  );
}

function AuthPage({ onForgotPassword, onLogin })  {
  const [isSignUp, setIsSignUp] = useState(false);
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showLoginPassword, setShowLoginPassword] = useState(false);
  const [showRegisterPassword, setShowRegisterPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  
const handleLogin = async (e) => {
  e.preventDefault();

  setLoading(true);

  try {
    const response = await fetch(`${API_BASE}/login`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        email: email,
        password: password,
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      alert(data.message || "Login failed");
      return;
    }

    alert("Login successful! Welcome " + data.user.full_name);

    setEmail("");
    setPassword("");

onLogin(data.user);

  } catch {
    alert("Unable to connect to the server.");
  } finally {
    setLoading(false);
  }
};


  const handleRegister = async (e) => {
  e.preventDefault();

  if (password !== confirmPassword) {
    alert("Passwords do not match!");
    return;
  }

  if (password.length < 8) {
    alert("Password must be at least 8 characters.");
    return;
  }

  setLoading(true);

  try {
    const response = await fetch(`${API_BASE}/register`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        full_name: fullName,
        email: email,
        password: password,
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      alert(data.message || "Registration failed.");
      return;
    }

    alert("Registration successful!");

    setFullName("");
    setEmail("");
    setPassword("");
    setConfirmPassword("");

  } catch {
    alert("Unable to connect to the server.");
  } finally {
    setLoading(false);
  }
};

  return (
    <div className="auth-page">
      <div className={`auth-card ${isSignUp ? "signup-active" : ""}`}>

        {/* LOGIN FORM */}
        <div className="form-panel login-form">
          <h2>LOGIN</h2>
          <p className="form-subtitle">Welcome back to Code pro</p>

          <Form onSubmit={handleLogin}>
            <Form.Group className="input-row">
              <Form.Control
  type="email"
  placeholder="Email Address"
  value={email}
  onChange={(e) => setEmail(e.target.value)}
  required
/>
            </Form.Group>

            <Form.Group className="input-row password-field">
              <Form.Control
                type={showLoginPassword ? "text" : "password"}
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
              <button
                type="button"
                className="password-toggle"
                onClick={() => setShowLoginPassword((prev) => !prev)}
                aria-label={showLoginPassword ? "Hide password" : "Show password"}
                title={showLoginPassword ? "Hide password" : "Show password"}
              >
                <EyeIcon visible={showLoginPassword} />
              </button>
            </Form.Group>

           <div className="forgot">
  <span onClick={onForgotPassword}>
    Forgot Password?
  </span>
</div>

            <Button type="submit" className="gold-button" disabled={loading}>
  {loading ? "Logging in..." : "LOGIN"}
</Button>
          </Form>

          <p className="switch-text">
            Don't have an account?{" "}
            <span onClick={() => setIsSignUp(true)}>Sign Up</span>
          </p>
        </div>

        {/* SIGN UP FORM */}
        <div className="form-panel signup-form">
          <h2 style={{ marginTop: "1px" }}>CREATE ACCOUNT</h2>
          <p className="form-subtitle">Join the Code pro community</p>

          <Form onSubmit={handleRegister}>
            <Form.Group className="input-row">
             <Form.Control
  type="text"
  placeholder="Full Name"
  value={fullName}
  onChange={(e) => setFullName(e.target.value)}
  required
/>
            </Form.Group>

            <Form.Group className="input-row">
              <Form.Control
  type="email"
  placeholder="Email Address"
  value={email}
  onChange={(e) => setEmail(e.target.value)}
  required
/>
            </Form.Group>

            <Form.Group className="input-row password-field">
              <Form.Control
                type={showRegisterPassword ? "text" : "password"}
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
              <button
                type="button"
                className="password-toggle"
                onClick={() => setShowRegisterPassword((prev) => !prev)}
                aria-label={showRegisterPassword ? "Hide password" : "Show password"}
                title={showRegisterPassword ? "Hide password" : "Show password"}
              >
                <EyeIcon visible={showRegisterPassword} />
              </button>
            </Form.Group>
            <Form.Group className="input-row password-field">
              <Form.Control
                type={showConfirmPassword ? "text" : "password"}
                placeholder="Confirm Password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
              />
              <button
                type="button"
                className="password-toggle"
                onClick={() => setShowConfirmPassword((prev) => !prev)}
                aria-label={showConfirmPassword ? "Hide confirm password" : "Show confirm password"}
                title={showConfirmPassword ? "Hide password" : "Show password"}
              >
                <EyeIcon visible={showConfirmPassword} />
              </button>
            </Form.Group>

            <Button type="submit" className="gold-button" disabled={loading}>
              {loading ? "Registering..." : "Register"}
            </Button>
          </Form>

          <p className="switch-text">
            Already have an account?{" "}
            <span onClick={() => setIsSignUp(false)}>Sign In</span>
          </p>
        </div>

        {/* SLIDING DIAGONAL GOLD PANEL */}
        <div className="gold-curtain">
          <div className={`curtain-content ${isSignUp ? "show-signup" : ""}`}>
            <div className="welcome-login">
              <h1>WELCOME BACK!</h1>
              <p>Continue your coding journey.</p>
            </div>

            <div className="welcome-signup">
              <h1>WELCOME!</h1>
              <p>Start building your coding skills.</p>
            </div>
          </div>
        </div>

      </div>

      <style>{`
        * {
          box-sizing: border-box;
        }

        .auth-page {
          min-height: 100vh;
          display: flex;
          justify-content: center;
          align-items: center;
          padding: 20px;
          background: #0b0b0d;
          font-family: Arial, sans-serif;
        }

        .auth-card {
          width: 800px;
          height: 400px;
          max-width: 100%;
          position: relative;
          overflow: hidden;
          background: #0b0b0d;
          border: 1px solid #d4af37;
          border-radius: 14px;
          box-shadow:
            0 0 15px rgba(212,175,55,0.18),
            0 0 35px rgba(212,175,55,0.08);
        }

        /* FORM PANELS */

        .form-panel {
          position: absolute;
          top: 0;
          width: 50%;
          height: 100%;
          padding: 30px 35px;
          display: flex;
          flex-direction: column;
          justify-content: center;
          z-index: 1;
          transition:
            opacity 0.45s ease,
            transform 0.7s ease,
            filter 0.45s ease;
        }

        .login-form {
          left: 0;
          opacity: 1;
          transform: translateX(0);
          filter: blur(0);
        }

        .signup-form {
          right: 0;
          opacity: 0;
          transform: translateX(45px);
          filter: blur(5px);
          pointer-events: none;
          padding: 35px 35px 12px;
          padding-top: 30px;
        }

        .signup-active .login-form {
          opacity: 0;
          transform: translateX(-45px);
          filter: blur(5px);
          pointer-events: none;
        }

        .signup-active .signup-form {
          opacity: 1;
          transform: translateX(0);
          filter: blur(0);
          pointer-events: auto;
          transition-delay: 0.25s;
        }

        .form-panel h2 {
          color: #d4af37;
          text-align: center;
          font-size: 21px;
          font-weight: 700;
          letter-spacing: 2px;
          margin-bottom: 3px;
        }

        .form-subtitle {
          text-align: center;
          color: #888;
          font-size: 13px;
          margin-bottom: 25px;
        }

        .input-row {
          margin-bottom: 16px;
        }

        .password-field {
          position: relative;
        }

        .password-field .form-control {
          padding-right: 34px;
        }

        .password-toggle {
          position: absolute;
          right: 4px;
          top: 50%;
          transform: translateY(-50%);
          background: transparent;
          border: none;
          color: #a89552;
          cursor: pointer;
          padding: 4px;
          display: flex;
          align-items: center;
          justify-content: center;
          transition: color 0.2s ease;
        }

        .password-toggle:hover {
          color: #ffd700;
        }

        .input-row .form-control,
        .input-row .form-select {
          background: transparent;
          color: white;
          border: none;
          border-bottom: 1px solid #8b752f;
          border-radius: 0;
          padding: 10px 4px;
          font-size: 13px;
          box-shadow: none;
        }

        .input-row .form-control::placeholder {
          color: #999;
        }

        .input-row .form-control:focus,
        .input-row .form-select:focus {
          border-bottom: 1px solid #ffd700;
          background: transparent;
          box-shadow: 0 2px 0 rgba(212,175,55,0.2);
        }

        .input-row .form-select option {
          background: #111;
          color: white;
        }

        .forgot {
          text-align: right;
          color: #d4af37;
          font-size: 12px;
          cursor: pointer;
          margin: 0 0 20px;
        }

        .gold-button {
          width: 100%;
          border: none !important;
          border-radius: 30px !important;
          padding: 11px !important;
          background: linear-gradient(
            100deg,
            #b8860b,
            #f5d061,
            #d4af37
          ) !important;
          color: #080808 !important;
          font-weight: bold !important;
          letter-spacing: 1px;
          cursor: pointer;
          transition: box-shadow 0.2s ease, transform 0.15s ease, opacity 0.2s ease;
        }

        .gold-button:hover:not(:disabled) {
          box-shadow: 0 0 15px rgba(212,175,55,0.45);
          transform: translateY(-1px);
        }

        .gold-button:disabled {
          opacity: 0.65;
          cursor: not-allowed;
        }

        .switch-text {
          text-align: center;
          color: #aaa;
          font-size: 12px;
          margin-top: 22px;
        }

        .switch-text span {
          color: #d4af37;
          font-weight: bold;
          cursor: pointer;
        }

        /* DIAGONAL GOLD CURTAIN */

        .gold-curtain {
          position: absolute;
          top: 0;
          left: 0;
          width: 50%;
          height: 100%;
          z-index: 5;
          overflow: hidden;
          background: linear-gradient(
            135deg,
            #b8860b,
            #d4af37,
            #f5d061
          );
          clip-path: polygon(
            15% 0,
            100% 0,
            85% 100%,
            0 100%
          );
          transform: translateX(100%);
          transition: transform 0.7s ease-in-out;
          box-shadow: 0 0 25px rgba(212,175,55,0.6);
        }

        .signup-active .gold-curtain {
          transform: translateX(0);
        }

        .curtain-content {
          position: absolute;
          inset: 0;
          display: flex;
          justify-content: center;
          align-items: center;
          text-align: center;
          color: #090909;
          padding: 25px;
        }

        .curtain-content h1 {
          font-size: 27px;
          font-weight: 900;
          letter-spacing: 1px;
        }

        .curtain-content p {
          font-size: 13px;
        }

        .welcome-login,
        .welcome-signup {
          position: absolute;
          width: 100%;
          padding: 15px;
          transition: opacity 0.35s ease, transform 0.4s ease;
        }

        .welcome-login {
          opacity: 1;
          transform: translateY(0);
        }

        .welcome-signup {
          opacity: 0;
          transform: translateY(12px);
        }

        .show-signup .welcome-login {
          opacity: 0;
          transform: translateY(-12px);
        }

        .show-signup .welcome-signup {
          opacity: 1;
          transform: translateY(0);
          transition-delay: 0.25s;
        }

        @media (max-width: 700px) {
          .auth-card {
            height: 540px;
          }

          .form-panel {
            width: 100%;
            padding: 30px;
          }

          .gold-curtain {
            display: none;
          }

          .login-form,
          .signup-form {
            width: 100%;
          }
        }
      `}</style>
    </div>
  );
}

export default AuthPage;
