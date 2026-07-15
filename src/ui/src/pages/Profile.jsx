import { useEffect, useState } from "react";
import { ensureAccessToken } from "../services/authGuard";
import { me } from "../services/auth";

export default function Profile() {
  const [user, setUser] = useState(null);

  useEffect(() => {
    async function load() {
      const token = await ensureAccessToken();
      const data = await me(token);
      setUser(data);
    }
    load();
  }, []);

  if (!user) return <div>Loading...</div>;

  return (
    <div style={{ padding: "2rem", fontFamily: "sans-serif" }}>
      <h2>User Profile</h2>
      <p><strong>Email:</strong> {user.email}</p>
      <p><strong>Role:</strong> {user.role}</p>
    </div>
  );
}
