import { useState, useEffect } from "react";
import { Toaster } from "sonner";
import Landing from "./components/Landing";
import StudyApp from "./components/StudyApp";
import { api } from "./api";
import type { User } from "./types";

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.user
      .me()
      .then(({ user }) => setUser(user))
      .catch(() => setUser(null))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    const theme = "dark";
    const isDark =
      theme === "dark" ||
      (theme === "system" &&
        window.matchMedia("(prefers-color-scheme: dark)").matches);
    document.documentElement.classList.toggle("dark", isDark);
  });

  const handleLogin = (u: User) => setUser(u);

  const handleLogout = () => {
    api.auth.logout();
    setUser(null);
  };

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center bg-[#080b14]">
        <div className="size-9 rounded-full border-2 border-blue-500/20 border-t-blue-500 animate-spin" />
      </div>
    );
  }

  return (
    <>
      <Toaster position="bottom-right" theme="dark" richColors />
      {user ? (
        <StudyApp
          user={user}
          onUserChange={(u) => {
            if (!u) handleLogout();
            else setUser(u);
          }}
        />
      ) : (
        <Landing onLogin={handleLogin} />
      )}
    </>
  );
}
