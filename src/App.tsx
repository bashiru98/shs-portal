import { Routes, Route } from "react-router-dom";
import Sidebar from "./components/Sidebar";
import Dashboard from "./pages/Dashboard";
import Students from "./pages/Students";
import EnrollStudent from "./pages/EnrollStudent";
import StudentDetail from "./pages/StudentDetail";
import Scores from "./pages/Scores";
import Reports from "./pages/Reports";
import Settings from "./pages/Settings";
import { useZoom } from "./hooks/useZoom";

export default function App() {
  const { zoom } = useZoom();

  return (
    <div className="flex h-screen overflow-hidden bg-surface dark:bg-[#0f172a]">
      <Sidebar />
      <main
        className="flex-1 overflow-auto bg-surface dark:bg-[#0f172a]"
        style={{
          zoom: `${zoom}%`,
        }}
      >
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/students" element={<Students />} />
          <Route path="/students/enroll" element={<EnrollStudent />} />
          <Route path="/students/:id" element={<StudentDetail />} />
          <Route path="/scores" element={<Scores />} />
          <Route path="/reports" element={<Reports />} />
          <Route path="/settings" element={<Settings />} />
        </Routes>
      </main>
    </div>
  );
}
