import { useState } from "react";
import { Link } from "react-router-dom";
import { forgotPassword } from "../api/client.js";

export default function ForgotPassword() {
  const [username, setUsername] = useState("");
  const [error, setError] = useState("");
  const [result, setResult] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setResult(null);
    try {
      setResult(await forgotPassword(username));
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="page-centered" data-testid="forgot-password-page">
      <div className="form-card">
        <h2>Forgot password</h2>
        <form onSubmit={handleSubmit}>
          <input
            data-testid="forgot-username"
            placeholder="Username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
          />
          <button data-testid="forgot-submit" type="submit">Send reset link</button>
        </form>
        {error && <p data-testid="forgot-error">{error}</p>}
        {result && (
          <div data-testid="forgot-confirmation">
            <p data-testid="forgot-message">{result.message}</p>
            <p>
              No email is sent in this demo. Use this link to reset:{" "}
              <Link to={result.resetLink} data-testid="forgot-reset-link">{result.resetLink}</Link>
            </p>
            <p data-testid="forgot-token">{result.resetToken}</p>
          </div>
        )}
        <p>
          <Link to="/login" data-testid="forgot-back-to-login">Back to login</Link>
        </p>
      </div>
    </div>
  );
}
