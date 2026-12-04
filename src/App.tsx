import { useState } from "react";
import SuperCooolFundiApp, { type AppUser } from "./super-coool-fundi-app";

// Keep the signed-in user across app restarts.
const USER_KEY = "fundi:user";

function loadUser(): AppUser | null {
  try {
    const raw = localStorage.getItem(USER_KEY);
    return raw ? (JSON.parse(raw) as AppUser) : null;
  } catch {
    return null;
  }
}

export default function App() {
  const [user, setUser] = useState<AppUser | null>(loadUser);

  const changeUser = (u: AppUser | null) => {
    setUser(u);
    try {
      if (u) localStorage.setItem(USER_KEY, JSON.stringify(u));
      else localStorage.removeItem(USER_KEY);
    } catch {
      /* storage unavailable — session-only login */
    }
  };

  return <SuperCooolFundiApp user={user} onUserChange={changeUser} />;
}
