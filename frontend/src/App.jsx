import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { StudyProvider, useStudy } from './context/StudyContext';
import Layout from './components/Layout';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import Subjects from './pages/Subjects';
import Sessions from './pages/Sessions';
import Timetable from './pages/Timetable';
import SetGoal from './pages/SetGoal';
import StreakHistory from './pages/StreakHistory';
import Summary from './pages/Summary';
import Assistant from './pages/Assistant';
import Profile from './pages/Profile';

function ProtectedRoute({ children }) {
  const { isAuthenticated } = useStudy();
  return isAuthenticated ? children : <Navigate to="/login" replace />;
}

export default function App() {
  return (
    <StudyProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route
            path="/"
            element={
              <ProtectedRoute>
                <Layout />
              </ProtectedRoute>
            }
          >
            <Route index element={<Navigate to="/dashboard" replace />} />
            <Route path="dashboard" element={<Dashboard />} />
            <Route path="subjects" element={<Subjects />} />
            <Route path="sessions" element={<Sessions />} />
            <Route path="timetable" element={<Timetable />} />
            <Route path="set-goal" element={<SetGoal />} />
            <Route path="streak-history" element={<StreakHistory />} />
            <Route path="summary" element={<Summary />} />
            <Route path="assistant" element={<Assistant />} />
            <Route path="profile" element={<Profile />} />
          </Route>
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </BrowserRouter>
    </StudyProvider>
  );
}
