const router = require('express').Router();
const c = require('../controllers/userController');
const { profileRules, idRule } = require('../validators/userValidators');
const validate = require('../middlewares/validate');
const { protect, authorize } = require('../middlewares/auth');
const { uploadAvatar } = require('../middlewares/upload');

router.put('/profile', protect, profileRules, validate, c.updateProfile);
router.put('/avatar', protect, uploadAvatar, c.updateAvatar);

router.get('/', protect, authorize('admin'), c.listUsers);
router.patch('/:id', protect, authorize('admin'), idRule, validate, c.adminUpdateUser);
router.delete('/:id', protect, authorize('admin'), idRule, validate, c.deleteUser);

module.exports = router;