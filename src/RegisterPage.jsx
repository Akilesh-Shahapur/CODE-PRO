
import { useState } from "react";

function RegisterPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  return (
    <div className="register-page">
      <style>{`
        .register-page {
          min-height: 100vh;
          width: 100%;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 20px;
          background: #080808;
          color: white;
          box-sizing: border-box;
        }

        .register-card {
          width: 100%;
          max-width: 680px;
          min-height: 380px;
          display: flex;
          position: relative;
          overflow: hidden;
          background: #101010;
          border: 1px solid #D4AF37;
          border-radius: 14px;
          box-shadow: 0 0 18px #D4AF3720;
        }

        .register-welcome {
          width: 43%;
          background: linear-gradient(135deg, #C49A25, #F0CC55);
          clip-path: polygon(0 0, 100% 0, 72% 100%, 0 100%);
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 20px 35px 20px 15px;
          text-align: center;
        }

        .register-welcome h2 {
          color: #080808;
          font-size: 27px;
          font-weight: 800;
        }

        .register-welcome p {
          color: #171000;
          font-size: 13px;
        }

        .register-form {
          width: 57%;
          padding: 25px 30px;
          display: flex;
          flex-direction: column;
          justify-content: center;
        }

        .register-form h2 {
          text-align: center;
          color: #E5C45B;
          font-size: 25px;
          font-weight: bold;
          margin-bottom: 5px;
        }

        .register-subtitle {
          text-align: center;
          color: #999;
          font-size: 12px;
          margin-bottom: 20px;
        }

        .register-label {
          display: block;
          color: #E5C45B;
          font-size: 13px;
          margin-bottom: 5px;
        }

        .register-input {
          width: 100%;
          height: 35px;
          padding: 8px 10px;
          margin-bottom: 12px;
          background: #1c1c1c;
          border: 1px solid #80651e;
          border-radius: 5px;
          color: white;
          outline: none;
          box-sizing: border-box;
        }

        .register-input:focus {
          border-color: #FFD700;
          box-shadow: 0 0 8px #D4AF3740;
        }

        .register-input::placeholder {
          color: #888;
        }

        .password-wrapper {
          position: relative;
          margin-bottom: 12px;
        }

        .password-wrapper .register-input {
          margin-bottom: 0;
          padding-right: 36px;
        }

        .password-toggle {
          position: absolute;
          right: 8px;
          top: 50%;
          transform: translateY(-50%);
          background: transparent;
          border: none;
          color: #a89552;
          cursor: pointer;
          padding: 2px;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .password-toggle:hover {
          color: #FFD700;
        }

        .register-button {
  width: 100%;
  height: 40px;
  margin-top: 8px;
  border: none;
  border-radius: 25px;
  background: linear-gradient(90deg, #B18A25, #E5C45B);
  color: #080808;
  font-size: 15px;
  font-weight: bold;
  cursor: pointer;
}

.register-button:hover {
  box-shadow: 0 0 15px #D4AF3760;
  transform: translateY(-2px);
}

        .register-footer {
          text-align: center;
          color: #ccc;
          font-size: 12px;
          margin-top: 15px;
        }

        .register-link {
          background: none;
          border: none;
          color: #E5C45B;
          font-weight: bold;
          text-decoration: underline;
          cursor: pointer;
        }

        @media (max-width: 600px) {
          .register-card {
            max-width: 400px;
          }

          .register-welcome {
            display: none;
          }

          .register-form {
            width: 100%;
            padding: 30px 25px;
          }
        }
      `}</style>

      <div className="register-card">

        <div className="register-welcome">
          <div>
            <h2>WELCOME!</h2>
            <p>Start building your coding skills.</p>
          </div>
        </div>

        <div className="register-form">

          <h2>CREATE ACCOUNT</h2>
          <p className="register-subtitle">
            Join the Code pro community
          </p>

          <form onSubmit={(e) => e.preventDefault()}>

            <label className="register-label">Full Name</label>
            <input
              className="register-input"
              type="text"
              placeholder="Enter your name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />

            <label className="register-label">Email Address</label>
            <input
              className="register-input"
              type="email"
              placeholder="Enter your email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />

            <label className="register-label">Password</label>
            <div className="password-wrapper">
              <input
                className="register-input"
                type={showPassword ? "text" : "password"}
                placeholder="Create a password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
              <button
                type="button"
                className="password-toggle"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                title={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? (
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M17.94 17.94A10.94 10.94 0 0 1 12 20c-7 0-11-8-11-8a21.77 21.77 0 0 1 5.06-5.94" />
                    <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a21.8 21.8 0 0 1-2.16 3.19" />
                    <path d="M14.12 14.12a3 3 0 1 1-4.24-4.24" />
                    <line x1="1" y1="1" x2="23" y2="23" />
                  </svg>
                ) : (
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                    <circle cx="12" cy="12" r="3" />
                  </svg>
                )}
              </button>
            </div>

            <label className="register-label">Confirm Password</label>
            <div className="password-wrapper">
              <input
                className="register-input"
                type={showConfirmPassword ? "text" : "password"}
                placeholder="Confirm your password"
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
                {showConfirmPassword ? (
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M17.94 17.94A10.94 10.94 0 0 1 12 20c-7 0-11-8-11-8a21.77 21.77 0 0 1 5.06-5.94" />
                    <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a21.8 21.8 0 0 1-2.16 3.19" />
                    <path d="M14.12 14.12a3 3 0 1 1-4.24-4.24" />
                    <line x1="1" y1="1" x2="23" y2="23" />
                  </svg>
                ) : (
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                    <circle cx="12" cy="12" r="3" />
                  </svg>
                )}
              </button>
            </div>

            <button className="register-button" type="submit">
              Register →
            </button>

          </form>

          <p className="register-footer">
            Already have an account?{" "}
            <button
              type="button"
              className="register-link"
              onClick={() => window.location.href = "/"}
            >
              Sign In
            </button>
          </p>

        </div>
      </div>
    </div>
  );
}

export default RegisterPage;
