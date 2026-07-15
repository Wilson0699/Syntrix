import { useEffect, useState } from "react";
import { ensureAccessToken } from "../services/authGuard";
import { me } from "../services/auth";

export default function RoleRoute({ role, children }) {
  const [allowed, setAllowed] = useState(false);

  useEffect(() => {
    async function check() {
      const token = await ensureAccessToken();
      if (!token) {
        window.location.href = "/login";
        return;
      }

      const user = await me(token);
      if (user.role === role) {
        setAllowed(true);
      } else {
        window.location.href = "/unauthorized";
      }
    }

    check();
  }, []);

  return allowed ? children : null;
}
