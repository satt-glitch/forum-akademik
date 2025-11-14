const db = require('../config/database');

const Answer = {
  getByQuestionId: (questionId, callback) => {
    const query = `
      SELECT a.*, u.username, u.role, u.nama_lengkap 
      FROM answers a 
      LEFT JOIN users u ON a.user_id = u.user_id 
      WHERE a.question_id = ? 
      ORDER BY a.created_at ASC
    `;
    db.execute(query, [questionId], callback);
  },
  
  create: (answerData, callback) => {
    const { question_id, user_id, body } = answerData;
    const query = 'INSERT INTO answers (question_id, user_id, body) VALUES (?, ?, ?)';
    db.execute(query, [question_id, user_id, body], callback);
  },
  
  acceptAnswer: (questionId, answerId, callback) => {
    const query = 'UPDATE questions SET accepted_answer_id = ? WHERE question_id = ?';
    db.execute(query, [answerId, questionId], callback);
  }
};

module.exports = Answer;