const db = require('../config/database');

const User = {
  create: (userData, callback) => {
    const { username, email, password_hash, nama_lengkap, role } = userData;
    const query = 'INSERT INTO users (username, email, password_hash, nama_lengkap, role) VALUES (?, ?, ?, ?, ?)';
    db.execute(query, [username, email, password_hash, nama_lengkap, role], callback);
  },
  
  findByEmail: (email, callback) => {
    const query = 'SELECT * FROM users WHERE email = ?';
    db.execute(query, [email], callback);
  },
  
  findById: (id, callback) => {
    const query = 'SELECT * FROM users WHERE user_id = ?';
    db.execute(query, [id], callback);
  },
  
  findByUsername: (username, callback) => {
    const query = 'SELECT * FROM users WHERE username = ?';
    db.execute(query, [username], callback);
  }
};

module.exports = User;