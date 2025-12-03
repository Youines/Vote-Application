const express = require('express');
const router = express.Router();
const resultsController = require('../Controllers/ResultController');
const tokenAuth = require('../middleware/tokenauth'); // ← Change ici

// Routes des résultats (publiques)
router.get('/', resultsController.getResults);
router.get('/live', resultsController.getLiveResults);
router.get('/candidates', resultsController.getCandidates);

// Route admin (protégée)
router.get('/stats', 
  tokenAuth.authenticate,  // ← Utilise tokenAuth
  tokenAuth.isAdmin,       // ← Utilise tokenAuth
  resultsController.getDetailedStats
);

module.exports = router;