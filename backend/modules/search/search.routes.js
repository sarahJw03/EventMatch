
const express = require('express');
const { search } = require('./search.controller');

const router = express.Router();

// Public endpoint for business search and package comparison
router.get('/', search);

module.exports = router;
