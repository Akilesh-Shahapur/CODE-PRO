
import { useState } from "react";
import { Container, Button } from "react-bootstrap";

function WelcomePage({ onContinue }) {
  const [leaving, setLeaving] = useState(false);

  const particles = [
    { top: "15%", left: "10%" },
    { top: "25%", left: "85%" },
    { top: "40%", left: "20%" },
    { top: "35%", left: "70%" },
    { top: "65%", left: "12%" },
    { top: "75%", left: "80%" },
    { top: "85%", left: "45%" },
    { top: "55%", left: "55%" },
    { top: "18%", left: "50%" },
    { top: "90%", left: "65%" },
  ];

  const handleContinue = () => {
    setLeaving(true);

    setTimeout(() => {
      onContinue?.();
    }, 900);
  };

  return (
    <div
      className={leaving ? "welcome-page leaving" : "welcome-page"}
      style={{
        minHeight: "100vh",
        width: "100%",
        background:
          "radial-gradient(circle at center, #171307 0%, #080808 55%, #000000 100%)",
        color: "#D4AF37",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        textAlign: "center",
        overflow: "hidden",
        position: "relative",
        padding: "20px",
      }}
    >
      <style>
        {`
          @keyframes float {
            0%, 100% { transform: translateY(0px); }
            50% { transform: translateY(-18px); }
          }

          @keyframes appear {
            from {
              opacity: 0;
              transform: translateY(20px);
            }
            to {
              opacity: 1;
              transform: translateY(0);
            }
          }

          @keyframes glow {
            0%, 100% { box-shadow: 0 0 10px #D4AF3740; }
            50% { box-shadow: 0 0 25px #D4AF3790; }
          }

          @keyframes particle {
            0%, 100% {
              opacity: 0.3;
              transform: translateY(0);
            }
            50% {
              opacity: 1;
              transform: translateY(-25px);
            }
          }

          @keyframes clickGlow {
            0% {
              box-shadow: 0 0 10px #D4AF37;
            }
            50% {
              box-shadow: 0 0 45px 15px #D4AF37;
            }
            100% {
              box-shadow: 0 0 10px #D4AF37;
            }
          }

          .logo-animation {
            animation: appear 1s ease forwards;
          }

          .title-animation {
            animation: appear 1s ease forwards;
          }

          .tagline-animation {
            animation: appear 1.3s ease forwards;
          }

          .button-animation {
            animation: appear 1.6s ease forwards, glow 3s ease-in-out infinite;
          }

          .button-clicked {
            animation: clickGlow 0.9s ease forwards;
          }

          .particle {
            position: absolute;
            width: 4px;
            height: 4px;
            border-radius: 50%;
            background: #D4AF37;
            animation: particle 4s ease-in-out infinite;
          }

          .welcome-page {
            transition: opacity 0.9s ease, transform 0.9s ease;
          }

          .welcome-page.leaving {
            opacity: 0;
            transform: translateY(-30px);
          }
        `}
      </style>

      {/* Floating background dots */}
      {particles.map((particle, index) => (
        <span
          key={index}
          className="particle"
          style={{
            top: particle.top,
            left: particle.left,
            animationDelay: `${index * 0.3}s`,
          }}
        />
      ))}

      <Container
        style={{
          maxWidth: "650px",
          position: "relative",
          zIndex: 2,
        }}
      >
        {/* Logo */}
       
<div className="logo-animation" style={{ marginBottom: "20px" }}>
  <svg
    width="110"
    height="100"
    viewBox="0 0 110 100"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
  >
    {/* Left bracket < */}
    <path
      d="M30 22 L5 50 L30 78"
      stroke="#D4AF37"
      strokeWidth="6"
      strokeLinecap="round"
      strokeLinejoin="round"
    />

    {/* Center slash / */}
    <path
      d="M48 80 L62 20"
      stroke="#D4AF37"
      strokeWidth="6"
      strokeLinecap="round"
    />

    {/* Right bracket > */}
    <path
      d="M75 22 L100 50 L75 78"
      stroke="#D4AF37"
      strokeWidth="6"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
</div>

        {/* Title */}
        <h1
          className="title-animation"
          style={{
            fontSize: "clamp(38px, 6vw, 58px)",
            fontWeight: "800",
            letterSpacing: "2px",
            color: "#E5C45B",
            marginBottom: "15px",
          }}
        >
          Code pro
        </h1>

        {/* Tagline */}
        <p
          className="tagline-animation"
          style={{
            color: "#E5E5E5",
            fontSize: "clamp(13px, 2vw, 18px)",
            fontWeight: "500",
            letterSpacing: "0.5px",
            lineHeight: "1.7",
            padding: "0 10px",
            margin: "0 auto 15px",
            maxWidth: "600px",
            overflowWrap: "break-word",
          }}
        >
          Code the logic, build the skill, crack the interview.
        </p>

        {/* Continue Button */}
        <Button
          className={
            leaving
              ? "button-clicked"
              : "button-animation"
          }
          onClick={handleContinue}
          disabled={leaving}
          style={{
            background: "#D4AF37",
            color: "#080808",
            border: "1px solid #D4AF37",
            borderRadius: "35px",
            padding: "13px 48px",
            fontSize: "17px",
            fontWeight: "bold",
            transition: "all 0.4s ease",
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.transform = "scale(1.08)";
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.transform = "scale(1)";
          }}
        >
          Continue →
        </Button>
      </Container>
    </div>
  );
}

export default WelcomePage;
