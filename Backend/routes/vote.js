const express = require('express');
const router = express.Router();
const voteController = require('../Controllers/VoteController');
const authMiddleware = require('../middleware/tokenauth');

// ========== NOUVELLE ROUTE : GET /api/vote/candidates ==========
// Récupérer la liste des candidats (accessible à tous les utilisateurs authentifiés)
router.get('/candidates', authMiddleware.authenticate, async (req, res) => {
  try {
    const db = require('../config/database');
    const [candidates] = await db.query(
      'SELECT id, name, color, description FROM candidates WHERE is_active = TRUE'
    );
    
    res.json({
      success: true,
      candidates
    });
  } catch (error) {
    console.error('Erreur récupération candidats:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la récupération des candidats'
    });
  }
});

// ========== Routes existantes ==========
router.post('/submit', authMiddleware.authenticate, authMiddleware.hasNotVoted, voteController.submitVote);
router.get('/status', authMiddleware.authenticate, voteController.getVoteStatus);
router.get('/history', authMiddleware.authenticate, authMiddleware.isAdmin, voteController.getVoteHistory);

module.exports = router;