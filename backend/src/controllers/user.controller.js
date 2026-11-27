const User = require('../models/User.model');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');

const getProfile = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user.id).populate('favorites');
  res.status(200).json({
    success: true,
    user,
  });
});

const updateProfile = asyncHandler(async (req, res) => {
  const { name, phone, avatar, addresses } = req.body;

  const user = await User.findById(req.user.id);
  if (!user) throw new ApiError(404, 'User not found');

  if (name) user.name = name;
  if (phone !== undefined) user.phone = phone;
  if (avatar) user.avatar = avatar;
  if (addresses) user.addresses = addresses;

  await user.save();

  res.status(200).json({
    success: true,
    message: 'Profile updated successfully',
    user: {
      id: user._id,
      name: user.name,
      email: user.email,
      phone: user.phone,
      avatar: user.avatar,
      role: user.role,
      isActive: user.isActive,
      addresses: user.addresses,
      favorites: user.favorites,
    },
  });
});

// ================= ADMIN: USER MANAGEMENT =================
const getAllUsersAdmin = asyncHandler(async (req, res) => {
  const users = await User.find({ role: 'user' }).sort({ createdAt: -1 });
  res.status(200).json({
    success: true,
    count: users.length,
    users,
  });
});

const toggleUserStatusAdmin = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) throw new ApiError(404, 'User not found');

  if (user.role === 'admin') {
    throw new ApiError(400, 'Cannot deactivate an administrator account');
  }

  user.isActive = typeof req.body.isActive === 'boolean' ? req.body.isActive : !user.isActive;
  await user.save();

  res.status(200).json({
    success: true,
    message: `User ${user.isActive ? 'activated' : 'deactivated'} successfully`,
    user,
  });
});

// ================= ADMIN: DELIVERY PARTNER MANAGEMENT =================
const getDeliveryPartnersAdmin = asyncHandler(async (req, res) => {
  const partners = await User.find({ role: 'delivery' }).sort({ createdAt: -1 });
  res.status(200).json({
    success: true,
    count: partners.length,
    partners,
  });
});

const createDeliveryPartnerAdmin = asyncHandler(async (req, res) => {
  const { name, email, phone, password } = req.body;

  if (!name || !email || !password) {
    throw new ApiError(400, 'Name, email, and password are required');
  }

  const existing = await User.findOne({ email });
  if (existing) {
    throw new ApiError(400, 'A user with this email already exists');
  }

  const partner = await User.create({
    name,
    email,
    phone: phone || '',
    password,
    role: 'delivery',
    isActive: true,
  });

  res.status(201).json({
    success: true,
    message: 'Delivery partner created successfully',
    partner: {
      _id: partner._id,
      name: partner.name,
      email: partner.email,
      phone: partner.phone,
      role: partner.role,
      isActive: partner.isActive,
      createdAt: partner.createdAt,
    },
  });
});

const updateDeliveryPartnerAdmin = asyncHandler(async (req, res) => {
  const { name, email, phone, isActive, password } = req.body;

  const partner = await User.findById(req.params.id);
  if (!partner || partner.role !== 'delivery') {
    throw new ApiError(404, 'Delivery partner not found');
  }

  if (name) partner.name = name;
  if (email) partner.email = email;
  if (phone !== undefined) partner.phone = phone;
  if (typeof isActive === 'boolean') partner.isActive = isActive;
  if (password && password.trim().length > 0) {
    partner.password = password;
  }

  await partner.save();

  res.status(200).json({
    success: true,
    message: 'Delivery partner updated successfully',
    partner: {
      _id: partner._id,
      name: partner.name,
      email: partner.email,
      phone: partner.phone,
      role: partner.role,
      isActive: partner.isActive,
      createdAt: partner.createdAt,
    },
  });
});

const deleteDeliveryPartnerAdmin = asyncHandler(async (req, res) => {
  const partner = await User.findOneAndDelete({ _id: req.params.id, role: 'delivery' });
  if (!partner) {
    throw new ApiError(404, 'Delivery partner not found');
  }

  res.status(200).json({
    success: true,
    message: 'Delivery partner deleted successfully',
  });
});

module.exports = {
  getProfile,
  updateProfile,
  getAllUsersAdmin,
  toggleUserStatusAdmin,
  getDeliveryPartnersAdmin,
  createDeliveryPartnerAdmin,
  updateDeliveryPartnerAdmin,
  deleteDeliveryPartnerAdmin,
};
