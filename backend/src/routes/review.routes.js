const express = require('express');
const router = express.Router();
const { getProductReviews, createReview, checkReviewEligibility } = require('../controllers/review.controller');
const { protect } = require('../middleware/auth.middleware');

router.get('/:productId', getProductReviews);
router.get('/:productId/eligibility', protect, checkReviewEligibility);
router.post('/', protect, createReview);

module.exports = router;
