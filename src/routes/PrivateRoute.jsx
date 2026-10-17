import React, { useContext } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import AuthContext from '../context/AuthContext';

const PrivateRoute = ({ children }) => {
  const { user, loading } = useContext(AuthContext);
  const location = useLocation();

  // On a hard navigation (page.goto, a refresh, opening a deep link),
  // AuthContext remounts and `user` starts null while it re-fetches
  // /users/me from the httpOnly session cookie — without this check that
  // brief window bounced an already-logged-in person to /login.
  if (loading) {
    return null;
  }

  if (!user) {
    // Redireciona para o login mantendo a rota original
    return <Navigate 
      to="/login" 
      state={{ from: location }} 
      replace 
    />;
  }

  return children;
};

export default PrivateRoute;