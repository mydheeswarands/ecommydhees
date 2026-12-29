const express = require('express');
const { body } = require('express-validator');
const validate = require('../middleware/validateMiddleware');
const { submitContact, subscribeNewsletter } = require('../controllers/contentController');

const router = express.Router();

router.post(
  '/contact',
  [
    body('fullName').trim().notEmpty().withMessage('Full name is required'),
    body('email').isEmail().withMessage('Valid email is required'),
    body('subject').trim().notEmpty().withMessage('Subject is required'),
    body('message').trim().notEmpty().withMessage('Message is required'),
  ],
  validate,
  submitContact
);

router.post('/newsletter', subscribeNewsletter);

module.exports = router;
