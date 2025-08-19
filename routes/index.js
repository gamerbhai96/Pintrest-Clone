
var express = require('express');
var router = express.Router();
const userModel = require("./users");
const passport = require('passport');
const upload = require('./multer');
const postModel= require('./post');

// Edit profile GET
router.get('/edit', isLoggedIn, async function(req, res, next) {
  const user = await userModel.findOne({ username: req.session.passport.user });
  res.render('edit', { user, nav: true });
});

router.post('/edit', isLoggedIn, upload.single('profileImage'), async function(req, res, next) {
  try {
    const user = await userModel.findOne({ username: req.session.passport.user });
    if (!user) return res.redirect('/profile');
    user.name = req.body.name;
    user.contact = req.body.contact;
    user.username = req.body.username;
    user.email = req.body.email;
    if (req.file) {
      user.profileImage = req.file.filename;
    }
    await user.save();
    res.redirect('/profile');
  } catch (err) {
    next(err);
  }
});


router.get('/', function(req, res, next) {
  res.render('index', { nav: false });
});
router.get('/login', function(req, res, next) {
  res.render('index', { nav: true });
});
router.get('/register', function(req, res, next) {
  res.render('register', { nav: false });
});

router.post('/register', async function(req, res, next) {
  try {
    const data = new userModel({
      username: req.body.username,
      email: req.body.email,
      contact: req.body.contact,
    });
    await userModel.register(data, req.body.password);
    passport.authenticate("local")(req, res, function() {
      res.redirect('/profile');
    });
  } catch (err) {
    if (err && err.name === 'MongoServerError' && err.code === 11000) {
      // Duplicate email or username
  return res.render('register', { error: 'Email or username already exists.', nav: false });
    }
    next(err);
  }
});
router.post('/login', passport.authenticate('local', {
  successRedirect: '/profile',
  failureRedirect: '/', // Redirect back to the login page on failure   // Optional: Enables flash messages for failures (e.g., "Incorrect password.")
}));

router.get('/logout', function(req, res, next) {
    req.logout(function(err) {
    if (err) { return next(err); }
    res.redirect('/');
  });
});
//protected route function for login
function isLoggedIn(req, res, next) {
  if(req.isAuthenticated()) {
    return next();
  }
  res.redirect('/');
}


router.get('/profile', isLoggedIn , async function(req, res, next) {
  const user = await userModel
  .findOne({username: req.session.passport.user})
  .populate('posts');
  res.render("profile", { user, nav: true });
});


router.post('/fileupload', isLoggedIn, upload.single("image"), async function(req, res, next) {
  const user = await userModel.findOne({username: req.session.passport.user});
  if (user && req.file) {
    user.profileImage = req.file.filename;
    await user.save();
  }
  res.redirect('/profile');
});


router.get('/add', isLoggedIn , async function(req, res, next) {
  const user = await userModel.findOne({username: req.session.passport.user});
  res.render("add", { user, nav: true });
});

router.post('/createpost', isLoggedIn , upload.single("postimage") , async function(req, res, next) {
  const user = await userModel.findOne({username: req.session.passport.user});
  const post = await postModel.create({
    user:user._id, 
    title : req.body.title,
    description: req.body.description,
    image :req.file.filename
  })
  
  user.posts.push(post._id);
  await user.save();
  res.redirect('/profile');
});

router.get('/show/posts' ,isLoggedIn, async function(req, res, next) {
  const user = await userModel.findOne({username: req.session.passport.user}).populate('posts');
  const posts = user.posts;
  res.render('show', { posts, user, nav: true })
  }
  );

  router.get('/feed' ,isLoggedIn, async function(req, res, next) {
  const user = await userModel.findOne({username: req.session.passport.user}).populate('posts');
  const posts = await postModel.find().populate('user');
  res.render('feed', { user, posts, nav: true });
  });

router.get('/post/:id', isLoggedIn, async function(req, res, next) {
  try {
    const post = await postModel.findById(req.params.id).populate('user');
    if (!post) return res.status(404).send('Post not found');
    res.render('post', { post, nav: true });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
