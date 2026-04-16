import { useState } from "react";
import SuperCooolFundiApp from "./super-coool-fundi-app";

type AppUser = { name: string; email: string; phone: string; location: string };

export default function App() {
  const [user, setUser] = useState<AppUser | null>(null);

  return (
    <SuperCooolFundiApp
      onBackToSite={() => {}}
      user={user}
      onUserChange={setUser}
    />
  );
}
