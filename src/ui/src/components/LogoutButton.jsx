import { logout } from "../services/session";

export default function LogoutButton() {
  return <button onClick={logout}>Logout</button>;
}
