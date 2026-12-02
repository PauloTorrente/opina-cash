import { Routes, Route, useLocation } from 'react-router-dom';
import ErrorBoundary from './components/common/ErrorBoundary';
import Home from './pages/home/Home';
import Login from './pages/auth/Login';
import Register from './pages/auth/Register';
import ForgotPassword from './pages/auth/ForgotPassword';
import ResetPassword from './pages/auth/ResetPassword';
import RegistrationSuccess from './pages/auth/RegistrationSuccess';
import ConditionTerms from './pages/auth/ConditionTerms';
import Survey from './pages/survey/Survey';
import Results from './pages/results/Results';
import CreateSurvey from './pages/survey/CreateSurvey'; 
import Profile from './pages/profile/Profile';
import FiltroPreliminar from './pages/profile/FiltroPreliminar';
import Dashboard from './pages/dashboard/Dashboard';
import Navbar from "./components/layout/Navbar/Navbar";
import PrivateRoute from './routes/PrivateRoute';
import { AuthProvider } from './context/AuthContext';
import styled from 'styled-components';

const MainContent = styled.div`
  padding-top: 80px; 
`;

function App() {
  const location = useLocation();
  return (
    <AuthProvider>
      <div>
        <Navbar />
        <MainContent>
          {/* A crash in one page shows a recovery screen instead of a blank
              app; navigating elsewhere resets it (resetKey). */}
          <ErrorBoundary resetKey={location.pathname}>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/forgot-password" element={<ForgotPassword />} />
            <Route path="/reset-password" element={<ResetPassword />} />
            <Route path="/register-success/:confirmationToken" element={<RegistrationSuccess />} />
            <Route path="/terms" element={<ConditionTerms />} />

            {/* Rotas protegidas */}
            {/* Forma con el token en el path — la que genera Enova Pulse
                al copiar el enlace de una encuesta (ver handleCopyLink). */}
            <Route
              path="/survey/:accessToken"
              element={
                <PrivateRoute>
                  <Survey />
                </PrivateRoute>
              }
            />
            {/* Forma con el token en query string — se mantiene por si hay
                algún enlace viejo compartido así. */}
            <Route
              path="/survey/respond"
              element={
                <PrivateRoute>
                  <Survey />
                </PrivateRoute>
              }
            />
            <Route
              path="/results"
              element={
                <PrivateRoute>
                  <Results />
                </PrivateRoute>
              }
            />
            <Route
              path="/results/:surveyId"
              element={
                <PrivateRoute>
                  <Results />
                </PrivateRoute>
              }
            />
            <Route
              path="/create-survey"
              element={
                <PrivateRoute>
                  <CreateSurvey />
                </PrivateRoute>
              }
            />
            <Route
              path="/profile"
              element={
                <PrivateRoute>
                  <Profile />
                </PrivateRoute>
              }
            />
            <Route
              path="/profile/filtro-preliminar"
              element={
                <PrivateRoute>
                  <FiltroPreliminar />
                </PrivateRoute>
              }
            />
            <Route
              path="/dashboard"
              element={
                <PrivateRoute adminOnly={true}>
                  <Dashboard />
                </PrivateRoute>
              }
            />
          </Routes>
          </ErrorBoundary>
        </MainContent>
      </div>
    </AuthProvider>
  );
}

export default App;
