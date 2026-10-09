import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { login } from "../api/client.js";
import { setUser } from "../utils/session.js";

export default function Login() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    try {
      const user = await login(username, password);
      setUser(user);
      navigate("/");
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="page-centered" data-testid="login-page">
      <div className="form-card">
        <h2>Login</h2>
        <form onSubmit={handleSubmit}>
          <input
            data-testid="login-username"
            placeholder="Username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
          />
          <input
            data-testid="login-password"
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          <button data-testid="login-submit" type="submit">Login</button>
        </form>
        {error && <p data-testid="login-error">{error}</p>}
        <p>
          <Link to="/forgot-password" data-testid="login-forgot-password">Forgot password?</Link>
        </p>
      </div>
    </div>
  );
}
