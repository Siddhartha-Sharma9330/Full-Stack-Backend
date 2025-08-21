var express = require('express');
const { 
  createUserController, 
  LoginHandlerController, 
  getUserListController,
  updateProfileMeController,
  viewMyProfileController,
  updateProfileofUserController
} = require('../controller/userController');
const { validateTokenMiddleware } = require('../middleware/AuthMiddleware');

var router = express.Router();

/* GET users listing. */
router.get('/', function(req, res, next) {
  res.send('respond with a resource');
});

router.post('/create', createUserController);
router.post("/login", LoginHandlerController);
router.get("/list", validateTokenMiddleware, getUserListController);

router.put("/profile", validateTokenMiddleware, updateProfileMeController);
router.get("/profile/me", validateTokenMiddleware, viewMyProfileController);
router.put("/profile/:id", validateTokenMiddleware, updateProfileofUserController);

module.exports = router;