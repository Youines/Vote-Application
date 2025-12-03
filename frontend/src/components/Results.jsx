import React, { useState, useEffect } from 'react';
import { resultsAPI } from '../services/api';
import './Results.css';

function Results() {
  const [results, setResults] = useState([]);
  const [totalVotes, setTotalVotes] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchResults();
    // Rafraîchir toutes les 10 secondes
    const interval = setInterval(fetchResults, 10000);
    return () => clearInterval(interval);
  }, []);

const fetchResults = async () => {
  try {
    const response = await resultsAPI.getResults();
    
    // 🔍 DÉBOGAGE : Afficher la réponse complète
    console.log('Réponse complète:', response);
    console.log('response.data:', response.data);
    console.log('response.results:', response.results);
    
    // ✅ Essayer les deux formats
    const data = response.data || response;
    
    if (data.success && data.results) {
      setResults(data.results);
      setTotalVotes(data.totalVotes);
    } else {
      console.error('Format de données incorrect:', data);
    }
    
  } catch (err) {
    console.error('Erreur résultats:', err);
  } finally {
    setLoading(false);
  }
};
  if (loading) return <div>Chargement des résultats...</div>;

  return (
    <div className="results-container">
      <h2>📊 Résultats du vote</h2>
      
      <div className="stats">
        <p><strong>Total des votes :</strong> {totalVotes}</p>
        <p><em>Dernière mise à jour : {new Date().toLocaleTimeString()}</em></p>
      </div>
      
      <div className="results-list">
        {results.map(result => (
          <div key={result.candidateId} className="result-item">
            <div className="result-header">
              <div 
                className="color-indicator" 
                style={{ backgroundColor: result.color }}
              ></div>
              <h3>{result.candidateName}</h3>
            </div>
            
            <div className="result-details">
              <div className="votes-info">
                <span className="votes-count">
                  {result.votes} vote{result.votes !== 1 ? 's' : ''}
                </span>
                <span className="votes-percentage">
                  {result.percentage}%
                </span>
              </div>
              
              <div className="progress-bar-container">
                <div 
                  className="progress-bar-fill"
                  style={{ 
                    width: `${result.percentage}%`,
                    backgroundColor: result.color
                  }}
                >
                  <span className="progress-text">
                    {result.percentage}%
                  </span>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default Results;