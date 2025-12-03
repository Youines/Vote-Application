const jwt = require('jsonwebtoken');
const db = require('../config/database');

const authMiddleware = {
  // Authentifier l'utilisateur via JWT (avec MySQL)
  authenticate: async (req, res, next) => {
    try {
      // Récupérer le token depuis le header
      const authHeader = req.headers.authorization;
      
      if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return res.status(401).json({
          success: false,
          message: 'Token d\'authentification manquant'
        });
      }
      
      const token = authHeader.split(' ')[1];
      
      // Vérifier le token
      const decoded = jwt.verify(token, process.env.JWT_SECRET || 'default_secret');
      
      // ✅ Chercher l'utilisateur dans MySQL
      const [users] = await db.query(
        'SELECT id, username, email, role, has_voted FROM users WHERE id = ?',
        [decoded.id]
      );
      
      if (users.length === 0) {
        return res.status(401).json({
          success: false,
          message: 'Utilisateur non trouvé'
        });
      }
      
      const user = users[0];
      
      // Ajouter l'utilisateur à la requête
      req.user = {
        id: user.id,
        username: user.username,
        email: user.email,
        role: user.role,
        hasVoted: user.has_voted
      };
      
      next();
      
    } catch (error) {
      if (error.name === 'TokenExpiredError') {
        return res.status(401).json({
          success: false,
          message: 'Token expiré'
        });
      }
      
      if (error.name === 'JsonWebTokenError') {
        return res.status(401).json({
          success: false,
          message: 'Token invalide'
        });
      }
      
      console.error('Authentication error:', error);
      res.status(500).json({
        success: false,
        message: 'Erreur d\'authentification'
      });
    }
  },

  // Vérifier si l'utilisateur est admin
  isAdmin: (req, res, next) => {
    if (req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Accès réservé aux administrateurs'
      });
    }
    next();
  },

  // Vérifier si l'utilisateur n'a pas encore voté
  hasNotVoted: (req, res, next) => {
    if (req.user.hasVoted) {
      return res.status(403).json({
        success: false,
        message: 'Vous avez déjà voté'
      });
    }
    next();
  }
};

module.exports = authMiddleware;