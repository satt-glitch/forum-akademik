const db = require('../config/database');

const Tag = {
  getAll: (callback) => {
    const query = `
      SELECT t.*, COUNT(qt.question_id) as question_count 
      FROM tags t 
      LEFT JOIN question_tags qt ON t.tag_id = qt.tag_id 
      GROUP BY t.tag_id 
      ORDER BY question_count DESC, tag_name ASC
    `;
    db.execute(query, callback);
  },
  
  findOrCreate: (tagName, callback) => {
    // Cari tag berdasarkan nama
    const findQuery = 'SELECT tag_id FROM tags WHERE tag_name = ?';
    db.execute(findQuery, [tagName], (err, results) => {
      if (err) return callback(err);
      
      if (results.length > 0) {
        // Tag sudah ada, return id-nya
        callback(null, results[0].tag_id);
      } else {
        // Tag belum ada, buat baru
        const insertQuery = 'INSERT INTO tags (tag_name) VALUES (?)';
        db.execute(insertQuery, [tagName], (err, results) => {
          if (err) return callback(err);
          callback(null, results.insertId);
        });
      }
    });
  }
};

module.exports = Tag;