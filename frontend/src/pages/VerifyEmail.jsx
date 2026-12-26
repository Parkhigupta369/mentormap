import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { studentAPI, mentorAPI } from "../services/api";
import "./VerifyEmail.css";

const VerifyEmail = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [status, setStatus] = useState("verifying"); // verifying, success, error
  const [message, setMessage] = useState("Verifying your email address...");

  useEffect(() => {
    const verifyEmail = async () => {
      const token = searchParams.get("token");
      const role = searchParams.get("role");

      if (!token || !role) {
        setStatus("error");
        setMessage("Invalid verification link. Please check your email and try again.");
        return;
      }

      try {
        let response;
        if (role === "student") {
          response = await studentAPI.verifyEmail(token);
        } else if (role === "mentor") {
          response = await mentorAPI.verifyEmail(token);
        } else {
          setStatus("error");
          setMessage("Invalid role specified.");
          return;
        }

        if (response.data.success) {
          setStatus("success");
          setMessage(response.data.data.message || "Email verified successfully!");
          
          // Redirect to login after 2 seconds
          setTimeout(() => {
            navigate("/login");
          }, 2000);
        }
      } catch (error) {
        setStatus("error");
        setMessage(
          error.response?.data?.message || 
          "Verification failed. The link may be expired or invalid."
        );
      }
    };

    verifyEmail();
  }, [searchParams, navigate]);

  return (
    <div className="verify-email-container">
      <div className="verify-email-card">
        {status === "verifying" && (
          <>
            <div className="spinner"></div>
            <h2>Verifying your email...</h2>
            <p>Please wait while we verify your email address.</p>
          </>
        )}

        {status === "success" && (
          <>
            <div className="success-icon">✓</div>
            <h2>Email Verified!</h2>
            <p>{message}</p>
            <p className="redirect-message">
              Redirecting to login page in 2 seconds...
            </p>
            <button 
              className="btn-primary"
              onClick={() => navigate("/login")}
            >
              Go to Login Now
            </button>
          </>
        )}

        {status === "error" && (
          <>
            <div className="error-icon">✗</div>
            <h2>Verification Failed</h2>
            <p>{message}</p>
            <div className="button-group">
              <button 
                className="btn-primary"
                onClick={() => navigate("/register")}
              >
                Register Again
              </button>
              <button 
                className="btn-secondary"
                onClick={() => navigate("/login")}
              >
                Go to Login
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default VerifyEmail;
