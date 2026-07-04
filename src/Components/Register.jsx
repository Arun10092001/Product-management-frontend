import React, { useState } from "react";
import { registerUser, loginUser } from "../api";

const Register = ({ onRegistered, onSwitchToLogin }) => {
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    if (!username || !email || !password) {
      setError("Please fill in username, email, and password.");
      return;
    }
    try {
      await registerUser({ username, email, password });
      // Auto-login after register
      const resp = await loginUser({ username, password });
      localStorage.setItem("access_token", resp.access_token);
      localStorage.setItem("role", resp.role);
      onRegistered && onRegistered(resp.role);
    } catch (err) {
      console.error(err);
      setError(
        err?.message
          ? String(err.message)
          : String(err) || "Registration failed",
      );
    }
  };

  return (
    <div className="auth-card">
      <h2>Register</h2>
      {error && <div className="error">{error}</div>}
      <form onSubmit={handleSubmit}>
        <input
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          placeholder="Username"
        />
        <input
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Email"
          type="email"
        />
        <input
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Password"
          type="password"
        />
        <button type="submit">Register</button>
      </form>
      <div className="auth-footer">
        <span>Already have an account?</span>
        <button type="button" className="link-button" onClick={onSwitchToLogin}>
          Login
        </button>
      </div>
    </div>
  );
};

export default Register;
