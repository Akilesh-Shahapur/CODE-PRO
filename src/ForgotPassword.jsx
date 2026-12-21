
import { useState } from "react";
import { API_BASE } from "./config";

function ForgotPassword({ onBack }) {
  const [email, setEmail] = useState("");

  const handleSubmit = async (e) => {
  e.preventDefault();

  try {
    const response = await fetch(`${API_BASE}/send-otp`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ email }),
    });

    const data = await response.json();

    if (!response.ok) {
      alert(data.message);
      return;
    }

    alert("OTP sent successfully! Check your Gmail.");
  } catch {
    alert("Unable to connect to the server.");
  }
};

  return (
    <div className="forgot-page">
      <div className="forgot-card">
        <div className="forgot-logo">CODE PRO</div>

        <h2>FORGOT PASSWORD?</h2>

        <p className="forgot-description">
          Don't worry! Enter your registered email address
          to reset your password.
        </p>

        <form onSubmit={handleSubmit}>
          <label>Email Address</label>

          <input
            type="email"
            placeholder="Enter your registered email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          <button type="submit">SEND OTP</button>
        </form>

        <p className="back-login" onClick={onBack}>
          ← Back to Login
        </p>
      </div>

      <style>{`
        .forgot-page {
          min-height: 100vh;
          display: flex;
          justify-content: center;
          align-items: center;
          background: #0b0b0d;
          padding: 20px;
          font-family: Arial, sans-serif;
        }

        .forgot-card {
          width: 420px;
          max-width: 100%;
          padding: 45px 35px;
          background: #101010;
          border: 1px solid #d4af37;
          border-radius: 14px;
          box-shadow: 0 0 25px rgba(212,175,55,0.12);
          text-align: center;
        }

        .forgot-logo {
          color: #d4af37;
          font-size: 15px;
          font-weight: bold;
          letter-spacing: 4px;
          margin-bottom: 28px;
        }

        .forgot-card h2 {
          color: #d4af37;
          font-size: 23px;
          font-weight: bold;
          margin-bottom: 12px;
        }

        .forgot-description {
          color: #999;
          font-size: 13px;
          line-height: 1.6;
          margin-bottom: 28px;
        }

        .forgot-card label {
          display: block;
          color: #d4af37;
          text-align: left;
          font-size: 13px;
          margin-bottom: 8px;
        }

        .forgot-card input {
          width: 100%;
          padding: 12px 5px;
          background: transparent;
          color: white;
          border: none;
          border-bottom: 1px solid #8b752f;
          outline: none;
          margin-bottom: 28px;
        }

        .forgot-card input:focus {
          border-bottom: 1px solid #ffd700;
        }

        .forgot-card button {
          width: 100%;
          padding: 12px;
          border: none;
          border-radius: 30px;
          background: linear-gradient(100deg,#b8860b,#f5d061,#d4af37);
          color: #080808;
          font-weight: bold;
          cursor: pointer;
        }

        .back-login {
          color: #d4af37;
          font-size: 13px;
          margin-top: 25px;
          cursor: pointer;
        }
      `}</style>
    </div>
  );
}

export default ForgotPassword;
