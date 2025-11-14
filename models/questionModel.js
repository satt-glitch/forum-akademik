const db = require('../config/database');

const Question = {
  getAll: (callback) => {
    const query = `
      SELECT q.*, u.username, u.role, u.nama_lengkap, 
             GROUP_CONCAT(DISTINCT t.tag_name) as tags,
             COUNT(DISTINCT a.answer_id) as answer_count,
             COUNT(DISTINCT c.comment_id) as comment_count
      FROM questions q
      LEFT JOIN users u ON q.user_id = u.user_id
      LEFT JOIN question_tags qt ON q.question_id = qt.question_id
      LEFT JOIN tags t ON qt.tag_id = t.tag_id
      LEFT JOIN answers a ON q.question_id = a.question_id
      LEFT JOIN comments c ON q.question_id = c.question_id
      GROUP BY q.question_id
      ORDER BY q.created_at DESC
    `;
    db.execute(query, callback);
  },
  
  getById: (id, callback) => {
    const query = `
      SELECT q.*, u.username, u.role, u.nama_lengkap,
             GROUP_CONCAT(DISTINCT t.tag_name) as tags
      FROM questions q
      LEFT JOIN users u ON q.user_id = u.user_id
      LEFT JOIN question_tags qt ON q.question_id = qt.question_id
      LEFT JOIN tags t ON qt.tag_id = t.tag_id
      WHERE q.question_id = ?
      GROUP BY q.question_id
    `;
    db.execute(query, [id], callback);
  },
  
  create: (questionData, callback) => {
    const { user_id, title, body } = questionData;
    const query = 'INSERT INTO questions (user_id, title, body) VALUES (?, ?, ?)';
    db.execute(query, [user_id, title, body], callback);
  },
  
  getByTag: (tagName, callback) => {
    const query = `
      SELECT q.*, u.username, u.role, u.nama_lengkap,
             GROUP_CONCAT(DISTINCT t.tag_name) as tags,
             COUNT(DISTINCT a.answer_id) as answer_count
      FROM questions q
      LEFT JOIN users u ON q.user_id = u.user_id
      LEFT JOIN question_tags qt ON q.question_id = qt.question_id
      LEFT JOIN tags t ON qt.tag_id = t.tag_id
      LEFT JOIN answers a ON q.question_id = a.question_id
      WHERE t.tag_name = ?
      GROUP BY q.question_id
      ORDER BY q.created_at DESC
    `;
    db.execute(query, [tagName], callback);
  },
  
  addTags: (questionId, tagIds, callback) => {
    if (tagIds.length === 0) return callback(null, {});
    
    let values = tagIds.map(tagId => [questionId, tagId]);
    const query = 'INSERT INTO question_tags (question_id, tag_id) VALUES ?';
    db.query(query, [values], callback);
  }
};

module.exports = Question;