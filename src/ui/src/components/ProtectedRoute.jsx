import { useEffect, useState } from "react";
import { ensureAccessToken } from "../services/authGuard";

export default function ProtectedRoute({ children }) {
  const [allowed, setAllowed] = useState(false);

  useEffect(() => {
    async function check() {
      const token = await ensureAccessToken();
      if (!token) {
        window.location.href = "/login";
      } else {
        setAllowed(true);
      }
    }
    check();
  }, []);

  return allowed ? children : null;
}
