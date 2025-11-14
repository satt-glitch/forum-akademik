const bcrypt = require('bcrypt');
const { validationResult } = require('express-validator');
const User = require('../models/userModel');

const authController = {
  showLogin: (req, res) => {
    res.render('auth/login', { 
      errors: [], 
      oldInput: {},
      user: null 
    });
  },

  showRegister: (req, res) => {
    res.render('auth/register', { 
      errors: [], 
      oldInput: {},
      user: null 
    });
  },

  login: async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.render('auth/login', {
          errors: errors.array(),
          oldInput: req.body,
          user: null
        });
      }

      const { email, password } = req.body;
      
      User.findByEmail(email, async (err, results) => {
        if (err) {
          console.error('Database error:', err);
          return res.render('auth/login', {
            errors: [{ msg: 'Terjadi kesalahan sistem' }],
            oldInput: req.body,
            user: null
          });
        }

        if (results.length === 0) {
          return res.render('auth/login', {
            errors: [{ msg: 'Email atau password salah' }],
            oldInput: req.body,
            user: null
          });
        }

        const user = results[0];
        const isMatch = await bcrypt.compare(password, user.password_hash);
        
        if (!isMatch) {
          return res.render('auth/login', {
            errors: [{ msg: 'Email atau password salah' }],
            oldInput: req.body,
            user: null
          });
        }

        // Set session
        req.session.user = {
          user_id: user.user_id,
          username: user.username,
          email: user.email,
          nama_lengkap: user.nama_lengkap,
          role: user.role
        };

        res.redirect('/');
      });
    } catch (error) {
      console.error('Login error:', error);
      res.render('auth/login', {
        errors: [{ msg: 'Terjadi kesalahan sistem' }],
        oldInput: req.body,
        user: null
      });
    }
  },

  register: async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.render('auth/register', {
          errors: errors.array(),
          oldInput: req.body,
          user: null
        });
      }

      const { username, email, password, nama_lengkap, role } = req.body;

      // Cek apakah email sudah terdaftar
      User.findByEmail(email, async (err, emailResults) => {
        if (err) {
          console.error('Database error:', err);
          return res.render('auth/register', {
            errors: [{ msg: 'Terjadi kesalahan sistem' }],
            oldInput: req.body,
            user: null
          });
        }

        if (emailResults.length > 0) {
          return res.render('auth/register', {
            errors: [{ msg: 'Email sudah terdaftar' }],
            oldInput: req.body,
            user: null
          });
        }

        // Cek apakah username sudah terdaftar
        User.findByUsername(username, async (err, usernameResults) => {
          if (err) {
            console.error('Database error:', err);
            return res.render('auth/register', {
              errors: [{ msg: 'Terjadi kesalahan sistem' }],
              oldInput: req.body,
              user: null
            });
          }

          if (usernameResults.length > 0) {
            return res.render('auth/register', {
              errors: [{ msg: 'Username sudah terdaftar' }],
              oldInput: req.body,
              user: null
            });
          }

          // Hash password
          const hashedPassword = await bcrypt.hash(password, 12);

          const userData = {
            username,
            email,
            password_hash: hashedPassword,
            nama_lengkap,
            role: role || 'student'
          };

          User.create(userData, (err, results) => {
            if (err) {
              console.error('Create user error:', err);
              return res.render('auth/register', {
                errors: [{ msg: 'Terjadi kesalahan saat membuat akun' }],
                oldInput: req.body,
                user: null
              });
            }

            res.redirect('/login');
          });
        });
      });
    } catch (error) {
      console.error('Register error:', error);
      res.render('auth/register', {
        errors: [{ msg: 'Terjadi kesalahan sistem' }],
        oldInput: req.body,
        user: null
      });
    }
  },

  logout: (req, res) => {
    req.session.destroy((err) => {
      if (err) {
        console.error('Logout error:', err);
      }
      res.redirect('/login');
    });
  },

  showProfile: (req, res) => {
    res.render('profile/index', { 
      user: req.session.user 
    });
  }
};

module.exports = authController;