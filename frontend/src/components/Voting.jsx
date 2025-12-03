import React, { useState, useEffect } from 'react';
import { voteAPI } from '../services/api';

const Voting = () => {
  const [candidates, setCandidates] = useState([]);
  const [hasVoted, setHasVoted] = useState(false);
  const [voteInfo, setVoteInfo] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    checkVoteStatus();
  }, []);

  const checkVoteStatus = async () => {
    try {
      console.log('🔍 Vérification du statut...');
      setLoading(true);
      
      const response = await voteAPI.checkVoteStatus();
      console.log('✅ Réponse complète:', response);
      
      if (response.hasVoted) {
        console.log('✅ Utilisateur a déjà voté');
        setHasVoted(true);
        setVoteInfo(response.vote);
      } else {
        console.log('✅ Utilisateur peut voter, candidats:', response.candidates);
        setHasVoted(false);
        // ✅ CORRECTION : response.candidates (pas response.data.candidates)
        setCandidates(response.candidates || []);
      }
      
      setError(null);
      
    } catch (err) {
      console.error('❌ Erreur complète:', err);
      console.error('❌ Réponse erreur:', err.response?.data);
      setError(err.response?.data?.message || 'Erreur lors de la vérification du statut');
    } finally {
      setLoading(false);
    }
  };

  const handleVote = async (candidateId) => {
    if (!window.confirm('Confirmer votre vote ? Cette action est irréversible.')) {
      return;
    }

    try {
      console.log('🗳️ Envoi du vote pour candidat:', candidateId);
      const response = await voteAPI.submitVote(candidateId);
      console.log('✅ Vote enregistré:', response);
      
      alert(response.message || 'Vote enregistré avec succès !');
      await checkVoteStatus();
      
    } catch (err) {
      console.error('❌ Erreur vote:', err);
      alert(err.response?.data?.message || 'Erreur lors du vote');
    }
  };

  // ========== AFFICHAGE ==========

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: '50px' }}>
        <h2>Chargement...</h2>
      </div>
    );
  }

  if (error) {
    return (
      <div style={{ textAlign: 'center', padding: '50px' }}>
        <h2>Votez pour votre candidat</h2>
        <p style={{ color: 'red' }}>{error}</p>
        <button 
          onClick={() => checkVoteStatus()}
          style={{
            padding: '10px 20px',
            backgroundColor: '#3498db',
            color: 'white',
            border: 'none',
            borderRadius: '5px',
            cursor: 'pointer',
            marginTop: '20px'
          }}
        >
          Réessayer
        </button>
      </div>
    );
  }

  if (hasVoted) {
    return (
      <div style={{ textAlign: 'center', padding: '50px' }}>
        <h2 style={{ color: '#27ae60' }}>✅ Vous avez déjà voté !</h2>
        {voteInfo && (
          <div style={{ 
            marginTop: '20px', 
            padding: '20px', 
            backgroundColor: voteInfo.color || '#3498db',
            color: 'white',
            borderRadius: '10px',
            maxWidth: '400px',
            margin: '20px auto'
          }}>
            <h3>Votre vote : {voteInfo.candidateName}</h3>
            <p>Voté le : {new Date(voteInfo.timestamp).toLocaleString('fr-FR')}</p>
          </div>
        )}
        <p style={{ marginTop: '20px' }}>
          <a href="/results" style={{ color: '#3498db', textDecoration: 'none' }}>
            Voir les résultats →
          </a>
        </p>
      </div>
    );
  }

  return (
    <div style={{ padding: '20px', maxWidth: '900px', margin: '0 auto' }}>
      <h2 style={{ textAlign: 'center', color: '#2c3e50', marginBottom: '30px' }}>
        Votez pour votre candidat
      </h2>
      
      {candidates.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '50px' }}>
          <p style={{ color: '#e74c3c', fontSize: '18px' }}>
            Aucun candidat disponible pour le moment.
          </p>
        </div>
      ) : (
        <div style={{ 
          display: 'grid', 
          gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
          gap: '20px',
          marginTop: '30px'
        }}>
          {candidates.map(candidate => (
            <div 
              key={candidate.id}
              style={{
                border: `3px solid ${candidate.color || '#3498db'}`,
                borderRadius: '15px',
                padding: '25px',
                textAlign: 'center',
                backgroundColor: 'white',
                boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
                transition: 'transform 0.2s, box-shadow 0.2s',
                cursor: 'pointer'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = 'translateY(-5px)';
                e.currentTarget.style.boxShadow = '0 6px 20px rgba(0,0,0,0.15)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = 'translateY(0)';
                e.currentTarget.style.boxShadow = '0 4px 12px rgba(0,0,0,0.1)';
              }}
            >
              <div 
                style={{
                  width: '80px',
                  height: '80px',
                  borderRadius: '50%',
                  backgroundColor: candidate.color || '#3498db',
                  margin: '0 auto 20px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: 'white',
                  fontSize: '32px',
                  fontWeight: 'bold',
                  boxShadow: '0 4px 8px rgba(0,0,0,0.2)'
                }}
              >
                {candidate.name.charAt(candidate.name.length - 1)}
              </div>
              
              <h3 style={{ 
                color: candidate.color || '#2c3e50',
                marginBottom: '15px',
                fontSize: '22px'
              }}>
                {candidate.name}
              </h3>
              
              {candidate.description && (
                <p style={{ 
                  color: '#7f8c8d',
                  fontSize: '14px',
                  marginBottom: '25px',
                  minHeight: '40px'
                }}>
                  {candidate.description}
                </p>
              )}
              
              <button
                onClick={() => handleVote(candidate.id)}
                style={{
                  backgroundColor: candidate.color || '#3498db',
                  color: 'white',
                  border: 'none',
                  padding: '14px 30px',
                  borderRadius: '30px',
                  fontSize: '16px',
                  fontWeight: 'bold',
                  cursor: 'pointer',
                  transition: 'all 0.2s',
                  width: '100%',
                  boxShadow: '0 4px 8px rgba(0,0,0,0.2)'
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.opacity = '0.85';
                  e.currentTarget.style.transform = 'scale(1.05)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.opacity = '1';
                  e.currentTarget.style.transform = 'scale(1)';
                }}
              >
                🗳️ Voter
              </button>
            </div>
          ))}
        </div>
      )}
      
      <div style={{ 
        textAlign: 'center', 
        marginTop: '40px',
        padding: '20px',
        backgroundColor: '#fff3cd',
        border: '2px solid #ffc107',
        borderRadius: '10px'
      }}>
        <p style={{ color: '#856404', fontSize: '14px', margin: 0 }}>
          ⚠️ <strong>Attention :</strong> Vous ne pourrez voter qu'une seule fois. Votre choix est définitif.
        </p>
      </div>
    </div>
  );
};

export default Voting;