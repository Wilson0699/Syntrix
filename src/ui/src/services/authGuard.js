import { getAccessToken, getRefreshToken, saveSession } from "./session";
import { refresh } from "./auth";

export async function ensureAccessToken() {
  const accessToken = getAccessToken();
  const refreshToken = getRefreshToken();

  if (!accessToken && refreshToken) {
    const res = await refresh(refreshToken);
    if (res.accessToken) {
      saveSession(res.accessToken, refreshToken);
      return res.accessToken;
    }
  }

  return accessToken;
}
