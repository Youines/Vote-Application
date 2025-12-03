const bcrypt = require('bcryptjs');
const db = require('./config/database');

async function createAdmin() {
  try {
    const username = 'admin';
    const email = 'admin@admin.com';
    const password = 'admin123';
    
    // Hash du mot de passe
    const hashedPassword = await bcrypt.hash(password, 10);
    
    // Vérifier si admin existe
    const [existing] = await db.query(
      'SELECT id FROM users WHERE username = ? OR email = ?',
      [username, email]
    );
    
    if (existing.length > 0) {
      // Mettre à jour
      await db.query(
        'UPDATE users SET password_hash = ?, email = ?, role = ?, has_voted = FALSE WHERE username = ?',
        [hashedPassword, email, 'admin', username]
      );
      console.log('✅ Compte admin mis à jour');
    } else {
      // Créer
      await db.query(
        'INSERT INTO users (username, email, password_hash, role, has_voted) VALUES (?, ?, ?, ?, ?)',
        [username, email, hashedPassword, 'admin', false]
      );
      console.log('✅ Compte admin créé');
    }
    
    console.log('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('👤 Username: admin');
    console.log('🔑 Password: admin123');
    console.log('📧 Email: admin@admin.com');
    console.log('👑 Role: ADMIN');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');
    
    process.exit(0);
    
  } catch (error) {
    console.error('❌ Erreur:', error);
    process.exit(1);
  }
}

createAdmin();