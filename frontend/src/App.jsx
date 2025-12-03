import React, { useState, useEffect } from 'react';

import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Login from './components/Login';
import Register from './components/Register'; 
import Voting from './components/Voting';
import Results from './components/Results';
import AdminDashboard from './components/AdminDashboard';  // ✅ AJOUTÉ
import Navbar from './components/Navbar'; 
import './App.css';

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [user, setUser] = useState(null);

  // 1. Gère la vérification d'authentification au chargement
  useEffect(() => {
    const token = localStorage.getItem('token');
    const savedUser = localStorage.getItem('user');
    
    // Si le token et les données utilisateur existent en local, on considère l'utilisateur comme connecté
    if (token && savedUser) {
      try {
        setIsAuthenticated(true);
        setUser(JSON.parse(savedUser));
      } catch (error) {
        // En cas d'erreur de parsing (si le localStorage est corrompu)
        console.error("Erreur lors du parsing de l'utilisateur", error);
        localStorage.removeItem('token');
        localStorage.removeItem('user');
      }
    }
  }, []);

  // 2. Gère la connexion après le succès dans le composant Login
  const handleLogin = (userData) => {
    setIsAuthenticated(true);
    // userData doit contenir { id, username, email, role, hasVoted, etc. }
    setUser(userData);
  };

  // 3. Gère la déconnexion
  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setIsAuthenticated(false);
    setUser(null);
  };

  // ✅ 4. Composant pour rediriger selon le rôle
  const HomeRedirect = () => {
    if (!isAuthenticated) {
      return <Navigate to="/login" />;
    }
    // Si admin → Dashboard, sinon → Vote
    return user?.role === 'admin' ? 
      <Navigate to="/admin" /> : 
      <Navigate to="/vote" />;
  };

  // ✅ 5. Route protégée pour les admins uniquement
  const AdminRoute = ({ children }) => {
    if (!isAuthenticated) {
      return <Navigate to="/login" />;
    }
    if (user?.role !== 'admin') {
      return <Navigate to="/vote" />;
    }
    return children;
  };

  // ✅ 6. Route protégée pour les voters uniquement
  const VoterRoute = ({ children }) => {
    if (!isAuthenticated) {
      return <Navigate to="/login" />;
    }
    if (user?.role === 'admin') {
      return <Navigate to="/admin" />;
    }
    return children;
  };

  return (
    <Router>
      <div className="App">
        {/* La Navbar reçoit les fonctions et l'état pour afficher les infos utilisateur et le bouton de déconnexion */}
        <Navbar 
          isAuthenticated={isAuthenticated} 
          user={user} 
          onLogout={handleLogout} 
        />
        
        <div className="container">
          <Routes>
            {/* Route Login : Si non connecté -> Login, sinon -> Redirige selon rôle */}
            <Route 
              path="/login" 
              element={
                !isAuthenticated ? 
                  <Login onLogin={handleLogin} /> : 
                  <HomeRedirect />
              } 
            />
            
            {/* Route Register : Si non connecté -> Register, sinon -> Redirige selon rôle */}
            <Route 
              path="/register" 
              element={
                !isAuthenticated ? 
                  <Register /> : 
                  <HomeRedirect />
              } 
            />
            
            {/* ✅ Route Admin Dashboard (Protégée - Admin uniquement) */}
            <Route 
              path="/admin" 
              element={
                <AdminRoute>
                  <AdminDashboard />
                </AdminRoute>
              } 
            />
            
            {/* Route Vote (Protégée - Voters uniquement) */}
            <Route 
              path="/vote" 
              element={
                <VoterRoute>
                  <Voting />
                </VoterRoute>
              } 
            />
            
            {/* Route Résultats (Publique) */}
            <Route 
              path="/results" 
              element={<Results />} 
            />
            
            {/* Route de base : Redirige en fonction du rôle */}
            <Route 
              path="/" 
              element={<HomeRedirect />} 
            />

            {/* Route 404 - Redirection */}
            <Route 
              path="*" 
              element={<HomeRedirect />} 
            />
          </Routes>
        </div>
      </div>
    </Router>
  );
}

export default App;