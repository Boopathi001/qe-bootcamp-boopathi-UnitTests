import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { resetPassword } from "../api/client.js";

export default function ResetPassword() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get("token") || "";
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    if (newPassword !== confirmPassword) {
      setError("Passwords do not match");
      return;
    }
    try {
      const data = await resetPassword(token, newPassword);
      setSuccess(data.message);
      setNewPassword("");
      setConfirmPassword("");
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="page-centered" data-testid="reset-password-page">
      <div className="form-card">
        <h2>Reset password</h2>
        {!token ? (
          <p data-testid="reset-error">Reset token is missing. Please request a new reset link.</p>
        ) : (
          <form onSubmit={handleSubmit}>
            <input
              data-testid="reset-new-password"
              type="password"
              placeholder="New password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
            />
            <input
              data-testid="reset-confirm-password"
              type="password"
              placeholder="Confirm new password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
            />
            <button data-testid="reset-submit" type="submit">Reset password</button>
          </form>
        )}
        {error && <p data-testid="reset-error">{error}</p>}
        {success && (
          <p data-testid="reset-success">
            {success} <Link to="/login" data-testid="reset-login-link">Go to login</Link>
          </p>
        )}
      </div>
    </div>
  );
}
