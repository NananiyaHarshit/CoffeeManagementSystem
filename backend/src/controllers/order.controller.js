const Order = require('../models/Order.model');
const Coffee = require('../models/Coffee.model');
const Cart = require('../models/Cart.model');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const { sendOrderConfirmationEmail } = require('../services/email.service');

const createOrder = asyncHandler(async (req, res) => {
  const { items, shippingAddress, paymentMethod = 'Mock Payment' } = req.body;

  if (!items || items.length === 0) {
    throw new ApiError(400, 'Cannot place order with empty items list');
  }

  if (!shippingAddress || !shippingAddress.fullName || !shippingAddress.address) {
    throw new ApiError(400, 'Complete shipping address is required');
  }

  let subtotal = 0;
  const verifiedItems = [];

  for (const item of items) {
    const productId = item.product || item.productId;
    const coffeeDoc = await Coffee.findById(productId);
    const itemPrice = coffeeDoc ? coffeeDoc.price : (item.price || 249);
    subtotal += itemPrice * item.quantity;

    verifiedItems.push({
      product: productId,
      name: coffeeDoc ? coffeeDoc.name : (item.name || 'Artisanal Coffee'),
      price: itemPrice,
      quantity: item.quantity,
      size: item.size || 'Medium (350ml)',
      image: coffeeDoc && coffeeDoc.images && coffeeDoc.images[0] ? coffeeDoc.images[0] : (item.image || ''),
    });
  }

  const tax = Math.round(subtotal * 0.05);
  const shippingFee = subtotal > 500 ? 0 : 49;
  const total = subtotal + tax + shippingFee;

  const order = await Order.create({
    user: req.user.id,
    items: verifiedItems,
    shippingAddress,
    subtotal,
    tax,
    shippingFee,
    total,
    paymentMethod,
    paymentStatus: paymentMethod === 'COD' ? 'pending' : 'paid',
    orderStatus: 'Order Placed',
    trackingHistory: [
      { status: 'Order Placed', note: 'Order placed and confirmed by Brew Haven' },
    ],
  });

  await Cart.findOneAndUpdate({ user: req.user.id }, { items: [] });

  // Send non-blocking order confirmation email
  sendOrderConfirmationEmail(req.user.email, order).catch((err) => console.error('Order email error:', err));

  res.status(201).json({
    success: true,
    message: 'Order placed successfully',
    order,
  });
});

const getMyOrders = asyncHandler(async (req, res) => {
  const orders = await Order.find({ user: req.user.id }).sort({ createdAt: -1 });

  res.status(200).json({
    success: true,
    count: orders.length,
    orders,
  });
});

const getOrderById = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id).populate('user', 'name email phone');

  if (!order) {
    throw new ApiError(404, 'Order not found');
  }

  res.status(200).json({
    success: true,
    order,
  });
});

const trackOrder = asyncHandler(async (req, res) => {
  const { id } = req.params;

  const order = await Order.findById(id);

  if (!order) {
    throw new ApiError(404, 'No order found with the provided Order ID');
  }

  res.status(200).json({
    success: true,
    tracking: {
      orderId: order._id,
      createdAt: order.createdAt,
      orderStatus: order.orderStatus,
      paymentStatus: order.paymentStatus,
      estimatedDelivery: order.estimatedDelivery || '30-45 mins',
      shippingAddress: order.shippingAddress,
      items: order.items,
      total: order.total,
      trackingHistory: order.trackingHistory,
    },
  });
});

const updateOrderStatus = asyncHandler(async (req, res) => {
  const { status, note } = req.body;
  const order = await Order.findById(req.params.id);

  if (!order) {
    throw new ApiError(404, 'Order not found');
  }

  order.orderStatus = status;
  order.trackingHistory.push({ status, note: note || `Updated to ${status}` });
  await order.save();

  res.status(200).json({
    success: true,
    message: 'Order status updated',
    order,
  });
});

module.exports = {
  createOrder,
  getMyOrders,
  getOrderById,
  trackOrder,
  updateOrderStatus,
};
