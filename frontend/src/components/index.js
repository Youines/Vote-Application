import React from 'react';
import ReactDOM from 'react-dom/client';

// Assurez-vous que l'extension est correcte (.jsx)
import App from './App.jsx'; 

// Cible l'élément <div id="root"> dans public/index.html
const root = ReactDOM.createRoot(document.getElementById('root'));

root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);