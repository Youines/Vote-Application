import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import './Navbar.css';

function Navbar({ isAuthenticated, user, onLogout }) {
  const navigate = useNavigate();

  const handleLogout = () => {
    onLogout();
    navigate('/login');
  };

  return (
    <nav className="navbar">
      <div className="nav-left">
        <Link to="/" className="nav-brand">
          🗳️ Système de Vote
        </Link>
      </div>
      
      <div className="nav-right">
        {isAuthenticated ? (
          <>
            <span className="user-info">
               {user?.username} ({user?.role})
            </span>
            
            {/* ✅ Afficher Vote et Résultats UNIQUEMENT pour les voters */}
            {user?.role === 'voter' && (
              <>
                <Link to="/vote" className="nav-link">Voter</Link>
                <Link to="/results" className="nav-link">Résultats</Link>
              </>
            )}
            
            {/* ✅ Afficher Dashboard UNIQUEMENT pour les admins */}
            {user?.role === 'admin' && (
              <>
                <Link to="/admin/dashboard" className="nav-link"> Dashboard</Link>
               
              </>
            )}
            
            <button onClick={handleLogout} className="logout-btn">
              Déconnexion
            </button>
          </>
        ) : (
          <Link to="/login" className="nav-link">Connexion</Link>
        )}
      </div>
    </nav>
  );
}

export default Navbar;