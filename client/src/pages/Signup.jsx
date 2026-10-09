import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { signup } from "../api/client.js";

export default function Signup() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    try {
      await signup(username, password);
      setSuccess(true);
      setTimeout(() => navigate("/login"), 1200);
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="page-centered" data-testid="signup-page">
      <div className="form-card">
        <h2>Sign Up</h2>
        <form onSubmit={handleSubmit}>
          <input
            data-testid="signup-username"
            placeholder="Username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
          />
          <input
            data-testid="signup-password"
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          <button data-testid="signup-submit" type="submit">Sign Up</button>
        </form>
        {error && <p data-testid="signup-error">{error}</p>}
        {success && <p data-testid="signup-success" className="add-message">Account created! Redirecting to login...</p>}
        <p style={{ marginTop: 12, fontSize: 14 }}>
          Already have an account? <Link to="/login">Log in</Link>
        </p>
      </div>
    </div>
  );
}
