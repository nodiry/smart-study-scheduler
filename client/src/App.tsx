import { useState, useEffect } from "react";
import { Toaster } from "sonner";
import Landing from "./components/Landing";
import StudyApp from "./components/StudyApp";
import { api } from "./api";
import type { User } from "./types";
import { getLang, setLang } from "./lib/i18n";
import type { Lang } from "./lib/lang";

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [lang, setLangState] = useState<Lang>(getLang);
  const changeLang = (l: Lang) => {
    setLang(l);
    setLangState(l);
  };

  useEffect(() => {
    api.user
      .me()
      .then(({ user }) => setUser(user))
      .catch(() => setUser(null))
      .finally(() => setLoading(false));
  }, []);



  const handleLogin = (u: User) => setUser(u);

  const handleLogout = () => {
    api.auth.logout();
    setUser(null);
  };

  if (loading) {
    return (
      <div className="flex h-dvh items-center justify-center bg-(--bg)">
        <div className="size-9 rounded-full border-2 border-blue-500/20 border-t-blue-500 animate-spin" />
      </div>
    );
  }

  return (
    <>
      <Toaster position="bottom-right" theme="system" richColors />
      {user ? (
        <StudyApp
          lang={lang}
          setLang={changeLang}
          user={user}
          onUserChange={(u) => {
            if (!u) handleLogout();
            else setUser(u);
          }}
        />
      ) : (
        <Landing onLogin={handleLogin} lang={lang} setLang={changeLang} />
      )}
    </>
  );
}
