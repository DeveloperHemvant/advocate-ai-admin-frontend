import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import Layout from './components/Layout';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Laws from './pages/Laws';
import Judgments from './pages/Judgments';
import Drafts from './pages/Drafts';
import Templates from './pages/Templates';
import Questions from './pages/Questions';
import Datasets from './pages/Datasets';
import TrainingRuns from './pages/TrainingRuns';
import Evaluations from './pages/Evaluations';

function ProtectedRoute({ children }) {
  const { token } = useAuth();
  if (!token) return <Navigate to="/login" replace />;
  return children;
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route
        path="/"
        element={
          <ProtectedRoute>
            <Layout />
          </ProtectedRoute>
        }
      >
        <Route index element={<Dashboard />} />
        <Route path="laws" element={<Laws />} />
        <Route path="judgments" element={<Judgments />} />
        <Route path="drafts" element={<Drafts />} />
        <Route path="templates" element={<Templates />} />
        <Route path="questions" element={<Questions />} />
        <Route path="datasets" element={<Datasets />} />
        <Route path="training-runs" element={<TrainingRuns />} />
        <Route path="evaluations" element={<Evaluations />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
