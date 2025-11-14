const db = require('../config/database');

const Comment = {
  getByQuestionId: (questionId, callback) => {
    const query = `
      SELECT c.*, u.username, u.role, u.nama_lengkap 
      FROM comments c 
      LEFT JOIN users u ON c.user_id = u.user_id 
      WHERE c.question_id = ? 
      ORDER BY c.created_at ASC
    `;
    db.execute(query, [questionId], callback);
  },
  
  create: (commentData, callback) => {
    const { question_id, user_id, body, parent_comment_id } = commentData;
    const query = 'INSERT INTO comments (question_id, user_id, body, parent_comment_id) VALUES (?, ?, ?, ?)';
    db.execute(query, [question_id, user_id, body, parent_comment_id || null], callback);
  }
};

module.exports = Comment;