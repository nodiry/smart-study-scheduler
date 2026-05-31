import { useState } from "react";
import { AnimatePresence } from "framer-motion";
import Sidebar from "./Sidebar";
import Session from "./Session";
import TestPanel from "./panels/TestPanel";
import SchedulePanel from "./panels/SchedulePanel";
import ProfilePanel from "./panels/ProfilePanel";
import type { User, Panel } from "../types";

interface Props {
  user: User;
  onUserChange: (user: User | null) => void;
}

export default function StudyApp({ user, onUserChange }: Props) {
  const [activePanel, setActivePanel] = useState<Panel>(null);
  const toggle = (p: Panel) => setActivePanel((prev) => (prev === p ? null : p));

  return (
    <div className="flex h-screen overflow-hidden" style={{ background: "#080b14" }}>
      <Sidebar active={activePanel} onSelect={toggle} onLogout={() => onUserChange(null)} />
      <main className="relative flex-1 overflow-hidden">
        <Session user={user} />
        <AnimatePresence>
          {activePanel === "tests" && (
            <TestPanel key="tests" user={user} onUserChange={onUserChange} onClose={() => setActivePanel(null)} />
          )}
          {activePanel === "schedule" && (
            <SchedulePanel key="schedule" user={user} onClose={() => setActivePanel(null)} />
          )}
          {activePanel === "profile" && (
            <ProfilePanel key="profile" user={user} onUserChange={onUserChange} onClose={() => setActivePanel(null)} />
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}
