const mongoose = require('mongoose');
const Review = require('../models/Review.model');
const Coffee = require('../models/Coffee.model');
const Order = require('../models/Order.model');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');

const getProductReviews = asyncHandler(async (req, res) => {
  const { productId } = req.params;

  const reviews = await Review.find({ product: productId })
    .populate('user', 'name avatar')
    .sort({ createdAt: -1 });

  res.status(200).json({
    success: true,
    count: reviews.length,
    reviews,
  });
});

const checkReviewEligibility = asyncHandler(async (req, res) => {
  const { productId } = req.params;

  let productQuery = productId;
  if (mongoose.Types.ObjectId.isValid(productId)) {
    productQuery = new mongoose.Types.ObjectId(productId);
  }

  // Check if the user has an order specifically containing this product ID
  const hasOrdered = await Order.findOne({
    user: req.user.id,
    $or: [
      { 'items.product': productQuery },
      { 'items.product': productId.toString() },
    ],
  });

  // Check if the user has already reviewed this product
  const existingReview = await Review.findOne({
    user: req.user.id,
    product: productId,
  });

  res.status(200).json({
    success: true,
    canReview: Boolean(hasOrdered && !existingReview),
    hasOrdered: Boolean(hasOrdered),
    alreadyReviewed: Boolean(existingReview),
  });
});

const createReview = asyncHandler(async (req, res) => {
  const { productId, rating, comment } = req.body;

  if (!productId || !rating || !comment) {
    throw new ApiError(400, 'Product ID, rating (1-5), and comment are required');
  }

  const coffee = await Coffee.findById(productId);
  if (!coffee) throw new ApiError(404, 'Product not found');

  let productQuery = productId;
  if (mongoose.Types.ObjectId.isValid(productId)) {
    productQuery = new mongoose.Types.ObjectId(productId);
  }

  // Strictly verify that this user ordered this specific coffee
  const hasOrdered = await Order.findOne({
    user: req.user.id,
    $or: [
      { 'items.product': productQuery },
      { 'items.product': productId.toString() },
    ],
  });

  if (!hasOrdered) {
    throw new ApiError(403, 'You can only review coffees you have ordered. This item was not found in your orders.');
  }

  const existingReview = await Review.findOne({ user: req.user.id, product: productId });
  if (existingReview) {
    throw new ApiError(400, 'You have already reviewed this coffee product');
  }

  const review = await Review.create({
    user: req.user.id,
    product: productId,
    rating: Number(rating),
    comment,
  });

  // Recalculate coffee average rating based only on actual database reviews
  const allReviews = await Review.find({ product: productId });
  const avgRating = allReviews.reduce((acc, r) => acc + r.rating, 0) / allReviews.length;

  coffee.rating = Number(avgRating.toFixed(1));
  coffee.reviewCount = allReviews.length;
  await coffee.save();

  const populatedReview = await Review.findById(review._id).populate('user', 'name avatar');

  res.status(201).json({
    success: true,
    message: 'Review submitted successfully',
    review: populatedReview,
    newRating: coffee.rating,
    reviewCount: coffee.reviewCount,
  });
});

module.exports = {
  getProductReviews,
  checkReviewEligibility,
  createReview,
};
