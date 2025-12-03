const db = require('../config/database');

const resultsController = {
  // Obtenir les résultats agrégés
  getResults: async (req, res) => {
    try {
      // Compter les votes par candidat avec MySQL
      const [results] = await db.query(`
        SELECT 
          c.id as candidateId,
          c.name as candidateName,
          c.color,
          c.description,
          COUNT(v.id) as votes,
          ROUND((COUNT(v.id) * 100.0 / (SELECT COUNT(*) FROM votes)), 2) as percentage
        FROM candidates c
        LEFT JOIN votes v ON c.id = v.candidate_id
        WHERE c.is_active = TRUE
        GROUP BY c.id, c.name, c.color, c.description
        ORDER BY votes DESC
      `);
      
      // Obtenir le nombre total de votes
      const [totalResult] = await db.query('SELECT COUNT(*) as total FROM votes');
      const totalVotes = totalResult[0].total;
      
      res.json({
        success: true,
        totalVotes,
        results,
        lastUpdated: new Date().toISOString()
      });
      
    } catch (error) {
      console.error('Get results error:', error);
      res.status(500).json({
        success: false,
        message: 'Erreur lors de la récupération des résultats'
      });
    }
  },

  // Obtenir les résultats en temps réel (pour affichage dynamique)
  getLiveResults: async (req, res) => {
    try {
      const [results] = await db.query(`
        SELECT 
          c.id as candidateId,
          c.name as candidateName,
          c.color,
          COUNT(v.id) as votes
        FROM candidates c
        LEFT JOIN votes v ON c.id = v.candidate_id
        WHERE c.is_active = TRUE
        GROUP BY c.id, c.name, c.color
        ORDER BY votes DESC
      `);
      
      const [totalResult] = await db.query('SELECT COUNT(*) as total FROM votes');
      const totalVotes = totalResult[0].total;
      
      res.json({
        success: true,
        totalVotes,
        results,
        timestamp: new Date().toISOString()
      });
      
    } catch (error) {
      console.error('Get live results error:', error);
      res.status(500).json({
        success: false,
        message: 'Erreur lors de la récupération des résultats en direct'
      });
    }
  },

  // Obtenir la liste des candidats
  getCandidates: async (req, res) => {
    try {
      const [candidates] = await db.query(
        'SELECT id, name, color, description FROM candidates WHERE is_active = TRUE ORDER BY id'
      );
      
      res.json({
        success: true,
        candidates: candidates.map(c => ({
          id: c.id,
          name: c.name,
          color: c.color,
          description: c.description || `Candidat ${c.name} pour les élections`
        }))
      });
      
    } catch (error) {
      console.error('Get candidates error:', error);
      res.status(500).json({
        success: false,
        message: 'Erreur lors de la récupération des candidats'
      });
    }
  },

  // Statistiques détaillées (admin seulement)
  getDetailedStats: async (req, res) => {
    try {
      // Statistiques générales
      const [stats] = await db.query(`
        SELECT 
          (SELECT COUNT(*) FROM users) as totalUsers,
          (SELECT COUNT(*) FROM users WHERE has_voted = TRUE) as votedUsers,
          (SELECT COUNT(*) FROM votes) as totalVotes,
          (SELECT COUNT(*) FROM candidates WHERE is_active = TRUE) as activeCandidates
      `);
      
      // Votes par heure (dernières 24h)
      const [votesByHour] = await db.query(`
        SELECT 
          DATE_FORMAT(voted_at, '%Y-%m-%d %H:00:00') as hour,
          COUNT(*) as count
        FROM votes
        WHERE voted_at >= NOW() - INTERVAL 24 HOUR
        GROUP BY hour
        ORDER BY hour DESC
      `);
      
      res.json({
        success: true,
        stats: stats[0],
        votesByHour
      });
      
    } catch (error) {
      console.error('Get detailed stats error:', error);
      res.status(500).json({
        success: false,
        message: 'Erreur lors de la récupération des statistiques'
      });
    }
  }
};

module.exports = resultsController;