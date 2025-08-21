var express = require('express');
var router = express.Router();

router.get('/professor', function(req, res, next) {

  res.json({
    name: 'professor',
    college: 'islington college', 
    tech:['javascript', 'nodejs', 'expressjs'],
  });
});

module.exports = router;