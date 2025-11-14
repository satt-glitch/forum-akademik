const { validationResult } = require('express-validator');
const Question = require('../models/questionModel');
const Answer = require('../models/answerModel');
const Comment = require('../models/commentModel');
const Tag = require('../models/tagModel');

const questionController = {
  showAll: (req, res) => {
    Question.getAll((err, results) => {
      if (err) {
        console.error('Error fetching questions:', err);
        return res.status(500).render('error', {
          message: 'Terjadi kesalahan saat mengambil data pertanyaan',
          user: req.session.user
        });
      }

      const questions = results.map(q => ({
        ...q,
        tags: q.tags ? q.tags.split(',') : []
      }));

      res.render('questions/index', {
        questions,
        user: req.session.user,
        currentPage: 'home'
      });
    });
  },

  showCreateForm: (req, res) => {
    Tag.getAll((err, tags) => {
      if (err) {
        console.error('Error fetching tags:', err);
        tags = [];
      }

      res.render('questions/create', {
        tags: tags || [],
        user: req.session.user,
        errors: [],
        oldInput: {}
      });
    });
  },

create: (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return Tag.getAll((err, tags) => {
      res.render('questions/create', {
        tags: tags || [],
        user: req.session.user,
        errors: errors.array(),
        oldInput: {
          title: req.body.title || '',
          body: req.body.body || '',
          tags: req.body.tags || '' // Pastikan tags adalah string
        }
      });
    });
  }

    const { title, body, tags } = req.body;
    const user_id = req.session.user.user_id;

      // Process tags from comma-separated string to array
  const tagArray = tags ? tags.split(',').map(tag => tag.trim()).filter(tag => tag !== '') : [];

    Question.create({ user_id, title, body }, (err, results) => {
      if (err) {
        console.error('Error creating question:', err);
        return res.status(500).render('error', {
          message: 'Terjadi kesalahan saat membuat pertanyaan',
          user: req.session.user
        });
      }

      const questionId = results.insertId;

    // Process tags
    if (tagArray.length > 0) {
      const tagPromises = tagArray.map(tagName => {
        return new Promise((resolve, reject) => {
          Tag.findOrCreate(tagName, (err, tagId) => {
            if (err) reject(err);
            else resolve(tagId);
          });
        });
      });

      Promise.all(tagPromises)
        .then(tagIds => {
          Question.addTags(questionId, tagIds, (err) => {
            if (err) console.error('Error adding tags:', err);
            res.redirect(`/questions/${questionId}`);
          });
        })
        .catch(err => {
          console.error('Error processing tags:', err);
          res.redirect(`/questions/${questionId}`);
        });
    } else {
      res.redirect(`/questions/${questionId}`);
    }
  });
},

  showDetail: (req, res) => {
    const questionId = req.params.id;

    Question.getById(questionId, (err, questionResults) => {
      if (err) {
        console.error('Error fetching question:', err);
        return res.status(500).render('error', {
          message: 'Terjadi kesalahan saat mengambil data pertanyaan',
          user: req.session.user
        });
      }

      if (questionResults.length === 0) {
        return res.status(404).render('error', {
          message: 'Pertanyaan tidak ditemukan',
          user: req.session.user
        });
      }

      const question = questionResults[0];
      question.tags = question.tags ? question.tags.split(',') : [];

      // Get answers
      Answer.getByQuestionId(questionId, (err, answers) => {
        if (err) {
          console.error('Error fetching answers:', err);
          answers = [];
        }

        // Get comments
        Comment.getByQuestionId(questionId, (err, comments) => {
          if (err) {
            console.error('Error fetching comments:', err);
            comments = [];
          }

          res.render('questions/detail', {
            question,
            answers: answers || [],
            comments: comments || [],
            user: req.session.user
          });
        });
      });
    });
  },

  showByTag: (req, res) => {
    const tagName = req.params.tag;

    Question.getByTag(tagName, (err, results) => {
      if (err) {
        console.error('Error fetching questions by tag:', err);
        return res.status(500).render('error', {
          message: 'Terjadi kesalahan saat mengambil data pertanyaan',
          user: req.session.user
        });
      }

      const questions = results.map(q => ({
        ...q,
        tags: q.tags ? q.tags.split(',') : []
      }));

      res.render('questions/by-tag', {
        questions,
        tagName,
        user: req.session.user,
        currentPage: 'tags'
      });
    });
  }
};

module.exports = questionController;