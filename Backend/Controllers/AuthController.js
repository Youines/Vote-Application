const db = require('../config/database');
const bcrypt = require('bcryptjs'); // Tu devras installer: npm install bcryptjs
const jwt = require('jsonwebtoken');

const authController = {
  // Inscription d'un nouvel utilisateur
  register: async (req, res) => {
    try {
      const { username, email, password } = req.body;

      // 1. Validation basique
      if (!username || !email || !password) {
        return res.status(400).json({ message: 'Tous les champs sont requis' });
      }

      // 2. Vérifier si l'utilisateur existe déjà
      const [existingUsers] = await db.query(
        'SELECT * FROM users WHERE email = ? OR username = ?',
        [email, username]
      );

      if (existingUsers.length > 0) {
        return res.status(409).json({ message: 'Email ou nom d\'utilisateur déjà pris' });
      }

      // 3. Hasher le mot de passe
      const salt = await bcrypt.genSalt(10);
      const passwordHash = await bcrypt.hash(password, salt);

      // 4. Insérer l'utilisateur
      const [result] = await db.query(
        'INSERT INTO users (username, email, password_hash, role) VALUES (?, ?, ?, ?)',
        [username, email, passwordHash, 'voter'] // Rôle par défaut : voter
      );

      res.status(201).json({
        success: true,
        message: 'Inscription réussie',
        userId: result.insertId
      });

    } catch (error) {
      console.error('Register error:', error);
      res.status(500).json({ message: 'Erreur lors de l\'inscription' });
    }
  },

  // Connexion
  login: async (req, res) => {
    try {
      const { email, password } = req.body;

      // 1. Récupérer l'utilisateur
      const [users] = await db.query('SELECT * FROM users WHERE email = ?', [email]);
      
      if (users.length === 0) {
        return res.status(401).json({ message: 'Email ou mot de passe incorrect' });
      }

      const user = users[0];

      // 2. Vérifier le mot de passe
      const isMatch = await bcrypt.compare(password, user.password_hash);
      
      if (!isMatch) {
        return res.status(401).json({ message: 'Email ou mot de passe incorrect' });
      }

      // 3. Créer le Token JWT
      const token = jwt.sign(
        { id: user.id, role: user.role },
        process.env.JWT_SECRET || 'default_secret', // Doit correspondre à ton middleware !
        { expiresIn: '24h' }
      );

      // 4. Mettre à jour la date de dernière connexion
      await db.query('UPDATE users SET last_login = NOW() WHERE id = ?', [user.id]);

      res.json({
        success: true,
        message: 'Connexion réussie',
        token,
        user: {
          id: user.id,
          username: user.username,
          email: user.email,
          role: user.role,
          hasVoted: user.has_voted
        }
      });

    } catch (error) {
      console.error('Login error:', error);
      res.status(500).json({ message: 'Erreur lors de la connexion' });
    }
  },

  // Déconnexion (Optionnel - Côté serveur on ne peut pas vraiment invalider un JWT sans liste noire, 
  // mais on peut renvoyer un succès pour que le front supprime le token)
  logout: (req, res) => {
    res.json({ success: true, message: 'Déconnecté avec succès' });
  },

  // Vérifier le token actuel (utile pour le frontend au rechargement de page)
  checkAuth: async (req, res) => {
    // Si la requête arrive ici, c'est que le middleware a déjà validé le token
    // Donc req.user est déjà rempli par ton middleware
    
    // On doit appeler cette fonction APRES le middleware authMiddleware.authenticate dans les routes
    if (!req.user) {
        return res.status(401).json({ success: false, message: 'Non authentifié' });
    }

    res.json({
      success: true,
      user: req.user
    });
  }
};

module.exports = authController;