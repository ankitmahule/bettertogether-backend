const router = require('express').Router();
const { protect } = require('../middleware/auth');
const { listAuthorities } = require('../controllers/authority.controller');

router.get('/', protect, listAuthorities);
module.exports = router;
