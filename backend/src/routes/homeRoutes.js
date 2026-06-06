const express = require('express');
const router = express.Router();

const { authRequired } = require('../middleware/authMiddleware');
const { getHome } = require('../controllers/homeController');

router.get('/', authRequired, getHome);

module.exports = router;

