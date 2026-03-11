import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import PrivateRoute from './components/PrivateRoute';

// Public
import Home from './pages/public/Home';
import Login from './pages/public/Login';
import Register from './pages/public/Register';

// Citizen
import CitizenDashboard from './pages/citizen/CitizenDashboard';
import Training from './pages/citizen/Training';
import ReportWaste from './pages/citizen/ReportWaste';
import CollectionSchedule from './pages/citizen/CollectionSchedule';
import Rewards from './pages/citizen/Rewards';
import Facilities from './pages/citizen/Facilities';

// Worker
import WorkerDashboard from './pages/worker/WorkerDashboard';
import ReportHousehold from './pages/worker/ReportHousehold';

// Champion
import ChampionDashboard from './pages/champion/ChampionDashboard';

// Admin
import AdminDashboard from './pages/admin/AdminDashboard';

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Public */}
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          {/* Citizen */}
          <Route path="/citizen" element={<PrivateRoute role="citizen"><CitizenDashboard /></PrivateRoute>} />
          <Route path="/citizen/training" element={<PrivateRoute role="citizen"><Training /></PrivateRoute>} />
          <Route path="/citizen/report" element={<PrivateRoute role="citizen"><ReportWaste /></PrivateRoute>} />
          <Route path="/citizen/schedule" element={<PrivateRoute role="citizen"><CollectionSchedule /></PrivateRoute>} />
          <Route path="/citizen/rewards" element={<PrivateRoute role="citizen"><Rewards /></PrivateRoute>} />
          <Route path="/citizen/facilities" element={<PrivateRoute role="citizen"><Facilities /></PrivateRoute>} />

          {/* Worker */}
          <Route path="/worker" element={<PrivateRoute role="worker"><WorkerDashboard /></PrivateRoute>} />
          <Route path="/worker/routes" element={<PrivateRoute role="worker"><WorkerDashboard /></PrivateRoute>} />
          <Route path="/worker/update" element={<PrivateRoute role="worker"><WorkerDashboard /></PrivateRoute>} />
          <Route path="/worker/report" element={<PrivateRoute role="worker"><ReportHousehold /></PrivateRoute>} />

          {/* Champion */}
          <Route path="/champion" element={<PrivateRoute role="champion"><ChampionDashboard /></PrivateRoute>} />
          <Route path="/champion/inspect" element={<PrivateRoute role="champion"><ChampionDashboard /></PrivateRoute>} />
          <Route path="/champion/area" element={<PrivateRoute role="champion"><ChampionDashboard /></PrivateRoute>} />

          {/* Admin */}
          <Route path="/admin" element={<PrivateRoute role="admin"><AdminDashboard /></PrivateRoute>} />
          <Route path="/admin/*" element={<PrivateRoute role="admin"><AdminDashboard /></PrivateRoute>} />

          {/* Fallback */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
