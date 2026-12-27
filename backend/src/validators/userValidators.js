const { body, param } = require('express-validator');

exports.idRule = param('id').isMongoId().withMessage('Invalid user id');

exports.profileRules = [
  body('name').optional().trim().notEmpty().withMessage('Name cannot be empty').isLength({ max: 80 }),
  body('headline').optional().trim().isLength({ max: 120 }).withMessage('Headline is too long'),
  body('company').optional().trim().isLength({ max: 120 }).withMessage('Company is too long'),
];