const router = require('express').Router(); const { protect } = require('../middleware/auth'); const upload = require('../middleware/upload'); const { uploadMedia } = require('../controllers/upload.controller');
router.post('/', protect, upload.array('media', 5), uploadMedia); module.exports = router;
