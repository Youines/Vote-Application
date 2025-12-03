import axios from 'axios';

const API_BASE_URL = 'http://localhost:3000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Intercepteur pour ajouter le token aux requêtes
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Intercepteur de réponse pour gérer les erreurs 401/403
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && (error.response.status === 401 || error.response.status === 403)) {
      console.error("Token expiré ou invalide. Déconnexion forcée.");
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// ========== API AUTHENTIFICATION ==========
export const authAPI = {
  login: (email, password) => 
    api.post('/auth/login', { email, password }),
  
  register: (username, email, password) => 
    api.post('/auth/register', { username, email, password }),

  logout: () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  }
};

// ========== API VOTES ========== ✅ CORRIGÉ
export const voteAPI = {
  // Récupérer la liste des candidats
  getCandidates: async () => {
    try {
      const response = await api.get('/vote/candidates'); // ✅ Route correcte
      return response.data;
    } catch (error) {
      console.error('Erreur récupération candidats:', error);
      throw error;
    }
  },

  // Voter pour un candidat
  submitVote: async (candidateId) => {
    try {
      // ✅ CHANGÉ: /vote/submit au lieu de /vote
      const response = await api.post('/vote/submit', { candidateId });
      return response.data;
    } catch (error) {
      console.error('Erreur soumission vote:', error);
      throw error;
    }
  },

  // Vérifier si l'utilisateur a déjà voté
  checkVoteStatus: async () => {
    try {
      const response = await api.get('/vote/status'); // ✅ Route correcte
      return response.data;
    } catch (error) {
      console.error('Erreur vérification statut:', error);
      throw error;
    }
  }
};

// ========== API RÉSULTATS ==========
export const resultsAPI = {
  getResults: async () => {
    try {
      const response = await api.get('/results');
      return response.data;
    } catch (error) {
      console.error('Erreur lors de la récupération des résultats:', error);
      throw error;
    }
  }
};

export default api;