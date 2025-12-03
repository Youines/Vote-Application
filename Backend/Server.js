const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');

// Charger les variables d'environnement
dotenv.config();

// Import des routes
const authRoutes = require('./routes/auth');
const voteRoutes = require('./routes/vote');
const resultsRoutes = require('./routes/results');

// Initialiser l'application
const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Routes de base
app.get('/', (req, res) => {
  res.json({
    message: 'API Système de Vote Électronique',
    version: '1.0.0',
    endpoints: {
      auth: '/api/auth/login',
      vote: '/api/vote',
      results: '/api/results'
    }
  });
});

// Route santé
app.get('/api/health', (req, res) => {
  res.json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    uptime: process.uptime()
  });
});

// Routes API
app.use('/api/auth', authRoutes);
app.use('/api/vote', voteRoutes);
app.use('/api/results', resultsRoutes);

// Gestion des erreurs 404
app.use((req, res, next) => {
  res.status(404).json({
    error: 'Endpoint not found',
    path: req.originalUrl
  });
});

// Middleware de gestion des erreurs
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({
    error: 'Something went wrong!',
    message: process.env.NODE_ENV === 'development' ? err.message : undefined
  });
});

// Démarrer le serveur
app.listen(PORT, () => {
  console.log(` Serveur backend démarré sur le port ${PORT}`);
  console.log(` Environnement: ${process.env.NODE_ENV}`);
  console.log(` URL: http://localhost:${PORT}`);
  console.log(` Health check: http://localhost:${PORT}/api/health`);
});