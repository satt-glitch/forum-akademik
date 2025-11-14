const Comment = require('../models/commentModel');

const commentController = {
  create: (req, res) => {
    const { question_id, body, parent_comment_id } = req.body;
    const user_id = req.session.user.user_id;

    // Validasi dasar
    if (!body || body.trim().length === 0) {
      return res.redirect(`/questions/${question_id}?error=Komentar tidak boleh kosong`);
    }

    Comment.create({ question_id, user_id, body, parent_comment_id }, (err, results) => {
      if (err) {
        console.error('Error creating comment:', err);
        return res.redirect(`/questions/${question_id}?error=Terjadi kesalahan saat membuat komentar`);
      }

      res.redirect(`/questions/${question_id}?success=Komentar berhasil ditambahkan`);
    });
  }
};

module.exports = commentController;