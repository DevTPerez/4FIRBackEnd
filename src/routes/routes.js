const express = require("express");
const router = express.Router();
const multer = require('multer');
const controller = require('../controllers/controller');
const  { check } = require('express-validator');
const { verifyJWT } = require('./authMiddleware')


router.get('/dynamic_content', controller.getDynamicContent);

router.post('/contact',controller.registerContact);

module.exports = router;    