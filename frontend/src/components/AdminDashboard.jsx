import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import './AdminDashboard.css';

function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [voteHistory, setVoteHistory] = useState([]);
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  
  const user = JSON.parse(localStorage.getItem('user'));
  const token = localStorage.getItem('token');
  
  // Vérifier si l'utilisateur est admin
  useEffect(() => {
    if (!user || user.role !== 'admin') {
      alert('Accès refusé - Réservé aux administrateurs');
      navigate('/');
      return;
    }
    
    fetchAdminData();
  }, []);
  
  const fetchAdminData = async () => {
    try {
      setLoading(true);
      
      // 1. Récupérer les statistiques
      const statsResponse = await axios.get(
        'http://localhost:3000/api/results/stats',
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setStats(statsResponse.data.stats);
      
      // 2. Récupérer l'historique des votes
      const historyResponse = await axios.get(
        'http://localhost:3000/api/vote/history',
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setVoteHistory(historyResponse.data.votes);
      
      // 3. Récupérer les résultats
      const resultsResponse = await axios.get(
        'http://localhost:3000/api/results'
      );
      setResults(resultsResponse.data.results);
      
    } catch (error) {
      console.error('Erreur admin:', error);
      alert('Erreur lors du chargement des données admin');
    } finally {
      setLoading(false);
    }
  };
  
  if (loading) {
    return (
      <div className="loading-container">
        <div className="spinner"></div>
        <p>Chargement des données administrateur...</p>
      </div>
    );
  }
  
  return (
    <div className="admin-dashboard">
      <div className="admin-header">
        <h1>👑 Tableau de Bord Administrateur</h1>
        <p className="welcome-text">Bienvenue, {user.username}</p>
      </div>
      
      {/* Cartes de statistiques */}
      {stats && (
        <div className="stats-grid">
          <div className="stat-card users">
            <div className="stat-icon">👥</div>
            <div className="stat-content">
              <h3>Utilisateurs Total</h3>
              <p className="stat-number">{stats.totalUsers}</p>
            </div>
          </div>
          
          <div className="stat-card voted">
            <div className="stat-icon">✅</div>
            <div className="stat-content">
              <h3>Ont Voté</h3>
              <p className="stat-number">{stats.votedUsers}</p>
              <p className="stat-percent">
                {((stats.votedUsers / stats.totalUsers) * 100).toFixed(1)}% de participation
              </p>
            </div>
          </div>
          
          <div className="stat-card votes">
            <div className="stat-icon">🗳️</div>
            <div className="stat-content">
              <h3>Total Votes</h3>
              <p className="stat-number">{stats.totalVotes}</p>
            </div>
          </div>
          
          <div className="stat-card candidates">
            <div className="stat-icon">📊</div>
            <div className="stat-content">
              <h3>Candidats Actifs</h3>
              <p className="stat-number">{stats.activeCandidates}</p>
            </div>
          </div>
        </div>
      )}
      
      {/* Résultats par candidat */}
      <div className="admin-section">
        <h2>📊 Résultats par Candidat</h2>
        <div className="results-cards">
          {results.map(result => (
            <div key={result.candidateId} className="result-card">
              <div 
                className="result-color-bar" 
                style={{ backgroundColor: result.color }}
              ></div>
              <div className="result-info">
                <h3>{result.candidateName}</h3>
                <div className="result-stats">
                  <span className="votes-count">{result.votes} votes</span>
                  <span className="votes-percentage">{result.percentage}%</span>
                </div>
                <div className="progress-bar">
                  <div 
                    className="progress-fill" 
                    style={{ 
                      width: `${result.percentage}%`,
                      backgroundColor: result.color 
                    }}
                  ></div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
      
      {/* Historique des votes */}
      <div className="admin-section">
        <h2>📜 Historique des Votes</h2>
        <div className="table-container">
          <table className="votes-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Utilisateur</th>
                <th>Candidat</th>
                <th>Date & Heure</th>
                <th>Adresse IP</th>
              </tr>
            </thead>
            <tbody>
              {voteHistory.length > 0 ? (
                voteHistory.map(vote => (
                  <tr key={vote.id}>
                    <td>#{vote.id}</td>
                    <td>
                      <span className="username-badge">{vote.username}</span>
                    </td>
                    <td>
                      <strong>{vote.candidate_name}</strong>
                    </td>
                    <td>
                      {new Date(vote.voted_at).toLocaleString('fr-FR', {
                        day: '2-digit',
                        month: '2-digit',
                        year: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                        second: '2-digit'
                      })}
                    </td>
                    <td>
                      <code>{vote.ip_address}</code>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="5" className="no-data">
                    Aucun vote enregistré pour le moment
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
      
      {/* Boutons d'action */}
      <div className="admin-actions">
        <button 
          className="btn-secondary" 
          onClick={() => navigate('/results')}
        >
          Voir les résultats publics
        </button>
        <button 
          className="btn-refresh" 
          onClick={fetchAdminData}
        >
          🔄 Actualiser les données
        </button>
      </div>
    </div>
  );
}

export default AdminDashboard;