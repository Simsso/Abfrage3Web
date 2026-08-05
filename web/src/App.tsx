import { Navigate, Route, Routes } from "react-router-dom";
import { useAuth } from "./auth/AuthProvider";
import Spinner from "./components/Spinner";
import DashboardPage from "./routes/DashboardPage";
import FriendsPage from "./routes/FriendsPage";
import Layout from "./routes/Layout";
import LoginPage from "./routes/LoginPage";
import QuizPage from "./routes/QuizPage";
import SettingsPage from "./routes/SettingsPage";
import WordListsPage from "./routes/WordListsPage";

function RequireAuth({ children }: { children: React.ReactNode }) {
  const { appUser, loading } = useAuth();
  if (loading) return <Spinner />;
  if (!appUser) return <Navigate to="/login" replace />;
  return <Layout>{children}</Layout>;
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/" element={<RequireAuth><DashboardPage /></RequireAuth>} />
      <Route path="/word-lists/*" element={<RequireAuth><WordListsPage /></RequireAuth>} />
      <Route path="/quiz" element={<RequireAuth><QuizPage /></RequireAuth>} />
      <Route path="/friends" element={<RequireAuth><FriendsPage /></RequireAuth>} />
      <Route path="/settings/*" element={<RequireAuth><SettingsPage /></RequireAuth>} />
    </Routes>
  );
}
