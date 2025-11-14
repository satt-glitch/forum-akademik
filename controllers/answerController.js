const Answer = require('../models/answerModel');
const Question = require('../models/questionModel');

const answerController = {
  create: (req, res) => {
    const { question_id, body } = req.body;
    const user_id = req.session.user.user_id;

    // Validasi dasar
    if (!body || body.trim().length === 0) {
      return res.redirect(`/questions/${question_id}?error=Jawaban tidak boleh kosong`);
    }

    Answer.create({ question_id, user_id, body }, (err, results) => {
      if (err) {
        console.error('Error creating answer:', err);
        return res.redirect(`/questions/${question_id}?error=Terjadi kesalahan saat membuat jawaban`);
      }

      res.redirect(`/questions/${question_id}?success=Jawaban berhasil ditambahkan`);
    });
  },

  accept: (req, res) => {
    const { question_id, answer_id } = req.body;
    const user_id = req.session.user.user_id;

    // Cek apakah user adalah pemilik pertanyaan
    Question.getById(question_id, (err, results) => {
      if (err) {
        console.error('Error fetching question:', err);
        return res.redirect(`/questions/${question_id}?error=Terjadi kesalahan`);
      }

      if (results.length === 0) {
        return res.redirect(`/questions/${question_id}?error=Pertanyaan tidak ditemukan`);
      }

      const question = results[0];
      if (question.user_id !== user_id) {
        return res.redirect(`/questions/${question_id}?error=Hanya penanya yang dapat menerima jawaban`);
      }

      Answer.acceptAnswer(question_id, answer_id, (err, results) => {
        if (err) {
          console.error('Error accepting answer:', err);
          return res.redirect(`/questions/${question_id}?error=Terjadi kesalahan saat menerima jawaban`);
        }

        res.redirect(`/questions/${question_id}?success=Jawaban telah diterima sebagai jawaban terbaik`);
      });
    });
  }
};

module.exports = answerController;