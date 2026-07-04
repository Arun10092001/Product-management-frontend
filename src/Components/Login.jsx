import React, { useState } from "react";
import { loginUser } from "../api";

const Login = ({ onLoginSuccess, onSwitchToRegister }) => {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    if (!username || !password) {
      setError("Please enter both username and password.");
      return;
    }
    try {
      const resp = await loginUser({ username, password });
      localStorage.setItem("access_token", resp.access_token);
      localStorage.setItem("role", resp.role);
      onLoginSuccess && onLoginSuccess(resp.role);
    } catch (err) {
      console.error(err);
      setError(
        err?.message ? String(err.message) : String(err) || "Login failed",
      );
    }
  };

  return (
    <div className="auth-card">
      <h2>Login</h2>
      {error && <div className="error">{error}</div>}
      <form onSubmit={handleSubmit}>
        <input
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          placeholder="Username"
        />
        <input
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Password"
          type="password"
        />
        <button type="submit">Login</button>
      </form>
      <div className="auth-footer">
        <span>Don't have an account?</span>
        <button type="button" className="link-button" onClick={onSwitchToRegister}>
          Register
        </button>
      </div>
    </div>
  );
};

export default Login;
