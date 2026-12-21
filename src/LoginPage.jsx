
import { useState } from "react";

function LoginPage({ onRegister, onForgotPassword }){
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  return (
    <div className="auth-page">
      <style>{`
        @keyframes cardEnter {
          from {
            opacity: 0;
            transform: translateY(15px) scale(.97);
          }
          to {
            opacity: 1;
            transform: translateY(0) scale(1);
          }
        }

        .auth-page {
          min-height: 100vh;
          width: 100%;
          display: flex;
          justify-content: center;
          align-items: center;
          padding: 20px;
          background: radial-gradient(circle, #171307, #080808 70%);
          color: white;
          box-sizing: border-box;
        }

        .auth-card {
          position: relative;
          width: 100%;
          max-width: 680px;
          height: 380px;
          background: #101010;
          border: 1px solid #D4AF37;
          border-radius: 14px;
          overflow: hidden;
          box-shadow: 0 0 15px #D4AF3725;
          animation: cardEnter .7s ease;
        }

        .auth-form {
          width: 60%;
          height: 100%;
          padding: 25px 30px;
          display: flex;
          flex-direction: column;
          justify-content: center;
          position: relative;
          z-index: 2;
          box-sizing: border-box;
        }

        .auth-title {
          color: #E5C45B;
          text-align: center;
          font-size: 28px;
          font-weight: bold;
          margin-bottom: 22px;
        }

        .auth-label {
          display: block;
          text-align: left;
          color: #E5C45B;
          font-size: 13px;
          margin-bottom: 5px;
        }

        .auth-input {
          display: block;
          width: 100%;
          height: 38px;
          padding: 8px 11px;
          margin-bottom: 15px;
          background: #1c1c1c;
          border: 1px solid #80651e;
          border-radius: 6px;
          color: white;
          outline: none;
          box-sizing: border-box;
        }

        .auth-input:focus {
          border-color: #E5C45B;
          box-shadow: 0 0 8px #D4AF3740;
        }

        .auth-input::placeholder {
          color: #888;
        }

        .password-wrapper {
          position: relative;
          margin-bottom: 15px;
        }

        .password-wrapper .auth-input {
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

        .auth-button {
          width: 100%;
          height: 38px;
          border: none;
          border-radius: 25px;
          background: linear-gradient(90deg, #B18A25, #E5C45B);
          color: #080808;
          font-weight: bold;
          cursor: pointer;
          transition: .3s;
        }

        .auth-button:hover {
          box-shadow: 0 0 15px #D4AF3760;
        }

        .auth-link {
          color: #E5C45B;
          background: none;
          border: none;
          text-decoration: underline;
          cursor: pointer;
          font-size: 13px;
        }

        .auth-welcome {
          position: absolute;
          top: 0;
          right: 0;
          width: 43%;
          height: 100%;
          background: linear-gradient(135deg, #E5C45B, #9A761E);
          clip-path: polygon(24% 0, 100% 0, 100% 100%, 0 100%);
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 20px 15px 20px 55px;
          box-sizing: border-box;
          text-align: center;
        }

        .auth-welcome-content {
          max-width: 190px;
        }

        .auth-welcome h2 {
          color: #090909;
          font-size: 22px;
          font-weight: 800;
          margin-bottom: 12px;
          white-space: nowrap;
        }

        .auth-welcome p {
          color: #201900;
          font-size: 12px;
          line-height: 1.6;
        }

        @media (max-width: 600px) {
          .auth-card {
            max-width: 430px;
            height: 380px;
          }

          .auth-form {
            width: 100%;
            padding: 25px;
          }

          .auth-welcome {
            display: none;
          }
        }
      `}</style>

      <div className="auth-card">

        {/* Login Form */}
        <div className="auth-form">

          <h2 className="auth-title">Login</h2>

          <form onSubmit={(e) => e.preventDefault()}>

            <label className="auth-label">
              Email Address
            </label>

            <input
              className="auth-input"
              type="email"
              placeholder="Enter your email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />

            <label className="auth-label">
              Password
            </label>

            <div className="password-wrapper">
              <input
                className="auth-input"
                type={showPassword ? "text" : "password"}
                placeholder="Enter your password"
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

            <p style={{
              textAlign: "right",
              margin: "-5px 0 15px"
            }}>
              <button
  type="button"
  className="auth-link"
  onClick={onForgotPassword}
>
  Forgot Password?
</button>
            </p>

            <button className="auth-button" type="submit">
              Login →
            </button>

          </form>

          <p style={{
            textAlign: "center",
            color: "#ccc",
            fontSize: "12px",
            marginTop: "18px",
            marginBottom: 0
          }}>z
            Don't have an account?{" "}
            <button
              type="button"
              className="auth-link"
              onClick={onRegister}
            >
              Sign Up
            </button>
          </p>

        </div>

        {/* Gold Welcome Panel */}
        <div className="auth-welcome">
          <div className="auth-welcome-content">

            <h2>WELCOME BACK!</h2>

            <p>
              Great to see you again. Continue your coding journey with Code pro.
            </p>

          </div>
        </div>

      </div>
    </div>
  );
}

export default LoginPage;
