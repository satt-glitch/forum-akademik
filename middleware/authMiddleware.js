const isAuthenticated = (req, res, next) => {
  if (req.session.user) {
    next();
  } else {
    res.redirect('/login');
  }
};

const isLecturer = (req, res, next) => {
  if (req.session.user && req.session.user.role === 'lecturer') {
    next();
  } else {
    res.status(403).send('Hanya dosen yang dapat mengakses fitur ini');
  }
};

const redirectIfAuthenticated = (req, res, next) => {
  if (req.session.user) {
    return res.redirect('/');
  }
  next();
};

module.exports = {
  isAuthenticated,
  isLecturer,
  redirectIfAuthenticated
};