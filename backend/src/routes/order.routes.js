const express = require('express');
const router = express.Router();
const {
  createOrder,
  getMyOrders,
  getOrderById,
  trackOrder,
  updateOrderStatus,
  getAllOrdersAdmin,
  cancelOrderAdmin,
  getAvailableOrdersDelivery,
  takeOrderDelivery,
  getMyDeliveries,
  updateDeliveryStatus,
} = require('../controllers/order.controller');
const { protect } = require('../middleware/auth.middleware');
const { adminOnly, deliveryOnly } = require('../middleware/admin.middleware');

router.get('/:id/track', trackOrder); // Public order tracking lookup

router.use(protect);

// Admin order routes
router.get('/admin/all', adminOnly, getAllOrdersAdmin);
router.patch('/:id/cancel', adminOnly, cancelOrderAdmin);
router.patch('/:id/status', adminOnly, updateOrderStatus);

// Delivery partner order routes
router.get('/delivery/available', deliveryOnly, getAvailableOrdersDelivery);
router.get('/delivery/my-deliveries', deliveryOnly, getMyDeliveries);
router.patch('/:id/take', deliveryOnly, takeOrderDelivery);
router.patch('/:id/delivery-status', deliveryOnly, updateDeliveryStatus);

// Customer order routes
router.post('/', createOrder);
router.get('/', getMyOrders);
router.get('/:id', getOrderById);

module.exports = router;
