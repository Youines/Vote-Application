const db = require('../config/database');

const voteController = {
  // Soumettre un vote
  submitVote: async (req, res) => {
    try {
      const { candidateId } = req.body;
      const userId = req.user.id;
      
      // ✅ NOUVEAU : Vérifier que l'utilisateur n'est PAS admin
      if (req.user.role === 'admin') {
        return res.status(403).json({
          success: false,
          message: 'Les administrateurs ne peuvent pas voter'
        });
      }
      
      // 1. Vérifier si le candidat existe et est actif
      const [candidates] = await db.query(
        'SELECT * FROM candidates WHERE id = ? AND is_active = TRUE',
        [candidateId]
      );
      
      if (candidates.length === 0) {
        return res.status(400).json({
          success: false,
          message: 'Candidat non valide'
        });
      }
      
      const candidate = candidates[0];
      
      // 2. Vérifier si l'utilisateur a déjà voté
      const [existingVotes] = await db.query(
        'SELECT * FROM votes WHERE user_id = ?',
        [userId]
      );
      
      if (existingVotes.length > 0) {
        return res.status(400).json({
          success: false,
          message: 'Vous avez déjà voté'
        });
      }
      
      // 3. Enregistrer le vote dans une transaction
      const connection = await db.getConnection();
      
      try {
        await connection.beginTransaction();
        
        // Insérer le vote
        const [result] = await connection.query(
          'INSERT INTO votes (user_id, candidate_id, ip_address) VALUES (?, ?, ?)',
          [userId, candidateId, req.ip]
        );
        
        // Mettre à jour has_voted
        await connection.query(
          'UPDATE users SET has_voted = TRUE WHERE id = ?',
          [userId]
        );
        
        await connection.commit();
        
        res.json({
          success: true,
          message: 'Vote enregistré avec succès',
          vote: {
            id: result.insertId,
            candidateId: candidateId,
            candidateName: candidate.name,
            timestamp: new Date().toISOString()
          }
        });
        
      } catch (error) {
        await connection.rollback();
        throw error;
      } finally {
        connection.release();
      }
      
    } catch (error) {
      console.error('Vote submission error:', error);
      res.status(500).json({
        success: false,
        message: 'Erreur lors de l\'enregistrement du vote'
      });
    }
  },

  // Obtenir le statut de vote de l'utilisateur
  getVoteStatus: async (req, res) => {
    try {
      const userId = req.user.id;
      const userRole = req.user.role;
      
      // Si admin, retourner directement qu'il ne peut pas voter
      if (userRole === 'admin') {
        return res.json({
          hasVoted: false,
          isAdmin: true,
          message: 'Les administrateurs ne peuvent pas voter'
        });
      }
      
      // Vérifier si l'utilisateur a voté
      const [votes] = await db.query(
        `SELECT v.*, c.name as candidate_name, c.color 
         FROM votes v 
         JOIN candidates c ON v.candidate_id = c.id 
         WHERE v.user_id = ?`,
        [userId]
      );
      
      if (votes.length > 0) {
        res.json({
          hasVoted: true,
          vote: {
            candidateId: votes[0].candidate_id,
            candidateName: votes[0].candidate_name,
            color: votes[0].color,
            timestamp: votes[0].voted_at
          }
        });
      } else {
        // Récupérer les candidats disponibles
        const [candidates] = await db.query(
          'SELECT id, name, color, description FROM candidates WHERE is_active = TRUE'
        );
        
        res.json({
          hasVoted: false,
          candidates
        });
      }
      
    } catch (error) {
      console.error('Get vote status error:', error);
      res.status(500).json({
        success: false,
        message: 'Erreur lors de la récupération du statut'
      });
    }
  },

  // Obtenir l'historique des votes (admin seulement)
  getVoteHistory: async (req, res) => {
    try {
      // La vérification admin est faite dans le middleware
      
      const [votes] = await db.query(`
        SELECT 
          v.id,
          v.user_id,
          u.username,
          v.candidate_id,
          c.name as candidate_name,
          v.voted_at,
          v.ip_address
        FROM votes v
        JOIN users u ON v.user_id = u.id
        JOIN candidates c ON v.candidate_id = c.id
        ORDER BY v.voted_at DESC
      `);
      
      res.json({
        success: true,
        totalVotes: votes.length,
        votes
      });
      
    } catch (error) {
      console.error('Get vote history error:', error);
      res.status(500).json({
        success: false,
        message: 'Erreur lors de la récupération de l\'historique'
      });
    }
  }
};

module.exports = voteController;