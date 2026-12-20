
import { useState } from "react";

function RegisterPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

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
            <input
              className="register-input"
              type="password"
              placeholder="Create a password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />

            <label className="register-label">Confirm Password</label>
            <input
              className="register-input"
              type="password"
              placeholder="Confirm your password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
            />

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
