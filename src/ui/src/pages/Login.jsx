import { useState } from "react";
import { login } from "../services/auth";
import { saveSession } from "../services/session";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  async function handleLogin() {
    const res = await login(email, password);

    if (res.accessToken) {
      saveSession(res.accessToken, res.refreshToken);
      window.location.href = "/dashboard";
    } else {
      alert("Login failed");
    }
  }

  return (
    <div style={{ padding: "2rem", fontFamily: "sans-serif" }}>
      <h2>Syntrix Login</h2>
      <input
        placeholder="Email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        style={{ display: "block", margin: "0.5rem 0", width: "100%" }}
      />
      <input
        placeholder="Password"
        type="password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        style={{ display: "block", margin: "0.5rem 0", width: "100%" }}
      />
      <button onClick={handleLogin}>Login</button>
    </div>
  );
}
