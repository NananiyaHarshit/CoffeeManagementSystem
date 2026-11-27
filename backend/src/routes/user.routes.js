const express = require('express');
const router = express.Router();
const {
  getProfile,
  updateProfile,
  getAllUsersAdmin,
  toggleUserStatusAdmin,
  getDeliveryPartnersAdmin,
  createDeliveryPartnerAdmin,
  updateDeliveryPartnerAdmin,
  deleteDeliveryPartnerAdmin,
} = require('../controllers/user.controller');
const { protect } = require('../middleware/auth.middleware');
const { adminOnly } = require('../middleware/admin.middleware');

router.use(protect);

router.get('/profile', getProfile);
router.patch('/profile', updateProfile);

// Admin user management
router.get('/admin/users', adminOnly, getAllUsersAdmin);
router.patch('/admin/users/:id/status', adminOnly, toggleUserStatusAdmin);

// Admin delivery partner management
router.get('/admin/delivery-partners', adminOnly, getDeliveryPartnersAdmin);
router.post('/admin/delivery-partners', adminOnly, createDeliveryPartnerAdmin);
router.patch('/admin/delivery-partners/:id', adminOnly, updateDeliveryPartnerAdmin);
router.delete('/admin/delivery-partners/:id', adminOnly, deleteDeliveryPartnerAdmin);

module.exports = router;
