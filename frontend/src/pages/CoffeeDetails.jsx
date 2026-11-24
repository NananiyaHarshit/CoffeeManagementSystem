import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { FaHeart, FaRegHeart, FaShoppingBag, FaBolt, FaStar, FaGlobe, FaFire, FaCheckCircle, FaLock } from 'react-icons/fa';
import RatingStars from '../components/common/RatingStars';
import QuantitySelector from '../components/common/QuantitySelector';
import CoffeeCard from '../components/coffee/CoffeeCard';
import useCart from '../hooks/useCart';
import useFavorites from '../hooks/useFavorites';
import useAuth from '../hooks/useAuth';
import {
  getCoffeeByIdApi,
  getProductReviewsApi,
  submitReviewApi,
  getCoffeesApi,
  checkReviewEligibilityApi,
} from '../services/coffee.service';
import { formatPrice } from '../utils/formatPrice';
import { toast } from 'react-toastify';

const CoffeeDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const { isFavorite, toggleFavorite } = useFavorites();
  const { user } = useAuth();

  const [coffee, setCoffee] = useState(null);
  const [selectedImage, setSelectedImage] = useState('');
  const [selectedSize, setSelectedSize] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [reviews, setReviews] = useState([]);
  const [relatedCoffees, setRelatedCoffees] = useState([]);
  const [loading, setLoading] = useState(true);

  // Eligibility state for reviews (Verified Purchaser check)
  const [eligibility, setEligibility] = useState({
    canReview: false,
    hasOrdered: false,
    alreadyReviewed: false,
    loading: false,
  });

  // Review Form state
  const [newRating, setNewRating] = useState(5);
  const [newComment, setNewComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);

  useEffect(() => {
    const fetchCoffeeDetails = async () => {
      try {
        setLoading(true);
        const data = await getCoffeeByIdApi(id);
        const prod = data.coffee;
        setCoffee(prod);
        setSelectedImage(prod.images[0]);
        if (prod.sizes && prod.sizes.length > 0) {
          setSelectedSize(prod.sizes[1] || prod.sizes[0]); // Default medium if available
        }

        // Fetch reviews
        const revData = await getProductReviewsApi(id);
        setReviews(revData.reviews || []);

        // Fetch related coffees
        const relData = await getCoffeesApi({ category: prod.category });
        setRelatedCoffees(relData.coffees.filter((c) => c._id !== prod._id).slice(0, 3));
      } catch (err) {
        console.error('Fetch coffee details error:', err);
        toast.error('Could not load coffee details');
      } finally {
        setLoading(false);
      }
    };

    fetchCoffeeDetails();
    window.scrollTo(0, 0);
  }, [id]);

  // Check review eligibility whenever user or product changes
  useEffect(() => {
    const checkEligibility = async () => {
      if (user && id) {
        try {
          setEligibility((prev) => ({ ...prev, loading: true }));
          const res = await checkReviewEligibilityApi(id);
          setEligibility({
            canReview: res.canReview,
            hasOrdered: res.hasOrdered,
            alreadyReviewed: res.alreadyReviewed,
            loading: false,
          });
        } catch (err) {
          setEligibility({
            canReview: false,
            hasOrdered: false,
            alreadyReviewed: false,
            loading: false,
          });
        }
      } else {
        setEligibility({
          canReview: false,
          hasOrdered: false,
          alreadyReviewed: false,
          loading: false,
        });
      }
    };

    checkEligibility();
  }, [user, id]);

  const handleAddToCart = () => {
    if (coffee) {
      addToCart(coffee, quantity, selectedSize);
    }
  };

  const handleBuyNow = () => {
    if (coffee) {
      addToCart(coffee, quantity, selectedSize);
      navigate('/checkout');
    }
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!user) {
      toast.info('Please log in to submit a review');
      navigate('/login');
      return;
    }

    if (!eligibility.hasOrdered) {
      toast.error('Only customers who have ordered this item can leave a review');
      return;
    }

    if (!newComment.trim()) {
      toast.error('Please enter a comment');
      return;
    }

    try {
      setSubmittingReview(true);
      const res = await submitReviewApi({
        productId: coffee._id,
        rating: newRating,
        comment: newComment,
      });
      toast.success('Thank you for your verified review!');
      setNewComment('');

      // Refresh reviews
      const revData = await getProductReviewsApi(id);
      setReviews(revData.reviews || []);
      setCoffee((prev) => ({
        ...prev,
        rating: res.newRating,
        reviewCount: res.reviewCount || revData.reviews?.length || 1,
      }));

      // Update eligibility state
      setEligibility({
        canReview: false,
        hasOrdered: true,
        alreadyReviewed: true,
        loading: false,
      });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to submit review');
    } finally {
      setSubmittingReview(false);
    }
  };

  if (loading || !coffee) {
    return (
      <div className="pt-32 pb-16 min-h-screen bg-cream flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block h-12 w-12 animate-spin rounded-full border-4 border-caramel border-t-transparent mb-4"></div>
          <p className="text-sm font-bold text-dark-espresso">Brewing coffee details...</p>
        </div>
      </div>
    );
  }

  const fav = isFavorite(coffee._id);

  return (
    <div className="pt-24 pb-16 min-h-screen bg-cream">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Breadcrumb Navigation */}
        <nav className="mb-6 flex items-center gap-2 text-xs text-coffee-brown/70">
          <Link to="/" className="hover:text-caramel">Home</Link>
          <span>/</span>
          <Link to="/coffee" className="hover:text-caramel">Coffee Shop</Link>
          <span>/</span>
          <span className="font-bold text-dark-espresso truncate">{coffee.name}</span>
        </nav>

        {/* Product Details Section */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 rounded-3xl bg-white p-6 sm:p-10 shadow-card border border-caramel/15 mb-16">
          {/* Left Gallery */}
          <div className="space-y-4">
            <div className="relative aspect-square w-full overflow-hidden rounded-2xl bg-cream border border-caramel/15">
              <img
                src={selectedImage}
                alt={coffee.name}
                className="h-full w-full object-cover transition-all duration-300"
              />
              <button
                onClick={() => toggleFavorite(coffee)}
                className="absolute top-4 right-4 flex h-10 w-10 items-center justify-center rounded-full bg-white/90 shadow-md backdrop-blur-sm text-caramel transition-transform hover:scale-110 active:scale-95"
              >
                {fav ? <FaHeart className="h-5 w-5 text-red-500" /> : <FaRegHeart className="h-5 w-5" />}
              </button>
            </div>

            {/* Thumbnail selector */}
            {coffee.images.length > 1 && (
              <div className="flex gap-3">
                {coffee.images.map((img, idx) => (
                  <button
                    key={idx}
                    onClick={() => setSelectedImage(img)}
                    className={`h-20 w-20 overflow-hidden rounded-xl border-2 transition-all ${
                      selectedImage === img ? 'border-caramel scale-105 shadow-sm' : 'border-transparent opacity-70'
                    }`}
                  >
                    <img src={img} alt="" className="h-full w-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Right Product Info */}
          <div className="space-y-6">
            <div>
              <div className="flex items-center gap-3 mb-2">
                <span className="rounded-full bg-caramel/15 px-3 py-1 text-xs font-bold text-coffee-brown">
                  {coffee.category}
                </span>
                {coffee.roastLevel !== 'N/A' && (
                  <span className="flex items-center gap-1 text-xs font-semibold text-coffee-brown/80">
                    <FaFire className="text-caramel" /> {coffee.roastLevel}
                  </span>
                )}
              </div>

              <h1 className="heading-serif text-3xl sm:text-4xl font-extrabold text-dark-espresso">
                {coffee.name}
              </h1>

              <div className="mt-3 flex items-center gap-3">
                <RatingStars rating={coffee.rating || 0} reviewCount={reviews.length} size="md" />
              </div>
            </div>

            {/* Price */}
            <div className="text-3xl font-extrabold text-dark-espresso">
              {formatPrice(coffee.price)}
            </div>

            {/* Description */}
            <p className="text-xs sm:text-sm text-coffee-brown/80 leading-relaxed">
              {coffee.description}
            </p>

            {/* Origin & Flavor Notes */}
            <div className="space-y-3 rounded-2xl bg-cream/60 p-4 border border-caramel/15 text-xs">
              <div className="flex items-center gap-2">
                <FaGlobe className="text-caramel" />
                <span className="font-bold text-dark-espresso">Origin:</span>
                <span className="text-coffee-brown/80">{coffee.origin}</span>
              </div>
              <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-caramel/10">
                <span className="font-bold text-dark-espresso mr-1">Tasting Notes:</span>
                {coffee.flavorNotes.map((note) => (
                  <span
                    key={note}
                    className="rounded-full bg-white px-2.5 py-0.5 text-[11px] font-semibold text-coffee-brown border border-caramel/20"
                  >
                    {note}
                  </span>
                ))}
              </div>
            </div>

            {/* Size Selector */}
            {coffee.sizes && coffee.sizes.length > 0 && (
              <div>
                <label className="block text-xs font-bold text-dark-espresso mb-2">Select Cup Size</label>
                <div className="flex flex-wrap gap-2">
                  {coffee.sizes.map((size) => (
                    <button
                      key={size}
                      onClick={() => setSelectedSize(size)}
                      className={`rounded-xl px-4 py-2.5 text-xs font-bold transition-all ${
                        selectedSize === size
                          ? 'bg-caramel text-cream shadow-md'
                          : 'bg-cream text-dark-espresso border border-caramel/20 hover:border-caramel/50'
                      }`}
                    >
                      {size}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Quantity Selector */}
            <div>
              <label className="block text-xs font-bold text-dark-espresso mb-2">Quantity</label>
              <QuantitySelector
                quantity={quantity}
                onDecrease={() => setQuantity(Math.max(1, quantity - 1))}
                onIncrease={() => setQuantity(quantity + 1)}
              />
            </div>

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row gap-3 pt-4 border-t border-cream">
              <button
                onClick={handleAddToCart}
                className="flex-1 flex items-center justify-center gap-2 rounded-full bg-caramel px-6 py-3.5 text-xs font-bold text-cream shadow-md transition-all hover:bg-coffee-brown active:scale-95"
              >
                <FaShoppingBag className="h-4 w-4" />
                Add to Cart
              </button>

              <button
                onClick={handleBuyNow}
                className="flex-1 flex items-center justify-center gap-2 rounded-full bg-dark-espresso px-6 py-3.5 text-xs font-bold text-cream shadow-md transition-all hover:bg-black active:scale-95"
              >
                <FaBolt className="h-4 w-4 text-amber-400" />
                Buy Now
              </button>
            </div>
          </div>
        </div>

        {/* Customer Reviews Section */}
        <div className="rounded-3xl bg-white p-6 sm:p-10 shadow-card border border-caramel/15 mb-16">
          <h2 className="heading-serif text-2xl font-bold text-dark-espresso mb-6">
            Customer Reviews ({reviews.length})
          </h2>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Reviews List */}
            <div className="lg:col-span-2 space-y-4">
              {reviews.length === 0 ? (
                <div className="rounded-2xl bg-cream/50 p-8 text-center border border-caramel/15">
                  <p className="text-xs text-coffee-brown/70 italic">No reviews yet for this coffee.</p>
                </div>
              ) : (
                reviews.map((rev) => (
                  <div key={rev._id} className="rounded-2xl bg-cream p-4 border border-caramel/10">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-3">
                        <img
                          src={rev.user?.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=400'}
                          alt=""
                          className="h-8 w-8 rounded-full object-cover"
                        />
                        <div>
                          <div className="flex items-center gap-2">
                            <h4 className="text-xs font-bold text-dark-espresso">{rev.user?.name || 'Coffee Lover'}</h4>
                            <span className="text-[10px] font-bold text-green-700 bg-green-100 px-1.5 py-0.2 rounded flex items-center gap-1">
                              <FaCheckCircle className="h-2 w-2" /> Verified Buyer
                            </span>
                          </div>
                          <span className="text-[10px] text-coffee-brown/60">
                            {new Date(rev.createdAt).toLocaleDateString([], {
                              month: 'short',
                              day: 'numeric',
                              year: 'numeric',
                            })}
                          </span>
                        </div>
                      </div>
                      <RatingStars rating={rev.rating} size="sm" />
                    </div>
                    <p className="text-xs text-coffee-brown/90 mt-2">{rev.comment}</p>
                  </div>
                ))
              )}
            </div>

            {/* Submit Review Form / Purchase Verification Check */}
            <div className="rounded-2xl bg-cream p-5 border border-caramel/20 h-fit">
              <div className="flex items-center justify-between mb-3 border-b border-caramel/15 pb-2">
                <h3 className="heading-serif text-base font-bold text-dark-espresso">Write a Review</h3>
                {eligibility.hasOrdered && (
                  <span className="text-[10px] font-bold text-green-700 bg-green-100 px-2 py-0.5 rounded-full flex items-center gap-1">
                    <FaCheckCircle className="h-2.5 w-2.5" /> Verified Buyer
                  </span>
                )}
              </div>

              {!user ? (
                /* 1. Guest: Ask to log in */
                <div className="text-center py-5 space-y-3">
                  <FaLock className="mx-auto h-8 w-8 text-caramel/60" />
                  <p className="text-xs text-coffee-brown/80">
                    Only verified buyers who ordered this coffee can leave a rating and review.
                  </p>
                  <Link
                    to="/login"
                    className="inline-block rounded-full bg-caramel px-6 py-2 text-xs font-bold text-cream hover:bg-coffee-brown transition-colors shadow-sm"
                  >
                    Log In to Review
                  </Link>
                </div>
              ) : eligibility.loading ? (
                /* 2. Loading verification */
                <div className="text-center py-8">
                  <div className="inline-block h-6 w-6 animate-spin rounded-full border-2 border-caramel border-t-transparent mb-2"></div>
                  <p className="text-[11px] text-coffee-brown/70 font-semibold">Verifying order history...</p>
                </div>
              ) : eligibility.alreadyReviewed ? (
                /* 3. User already reviewed */
                <div className="rounded-xl bg-green-50 p-5 border border-green-200 text-center space-y-2">
                  <FaCheckCircle className="mx-auto h-8 w-8 text-green-600" />
                  <h4 className="text-xs font-bold text-green-900">Review Submitted</h4>
                  <p className="text-[11px] text-green-800 leading-relaxed">
                    Thank you! You have already shared your review for this coffee.
                  </p>
                </div>
              ) : !eligibility.hasOrdered ? (
                /* 4. Logged in but has NOT ordered this coffee */
                <div className="rounded-xl bg-amber-50/80 p-5 border border-amber-200 text-center space-y-2.5">
                  <FaLock className="mx-auto h-8 w-8 text-amber-600" />
                  <h4 className="text-xs font-bold text-amber-900">Verified Buyers Only</h4>
                  <p className="text-[11px] text-amber-800 leading-relaxed">
                    Only customers who have ordered this coffee can leave a rating and review. Order this coffee today to rate and share your tasting experience!
                  </p>
                  <button
                    onClick={handleAddToCart}
                    className="inline-flex items-center gap-1.5 rounded-full bg-caramel px-4 py-2 text-[11px] font-bold text-cream hover:bg-coffee-brown transition-colors shadow-sm"
                  >
                    <FaShoppingBag className="h-3 w-3" /> Add to Cart & Order
                  </button>
                </div>
              ) : (
                /* 5. Eligible: Has ordered and not yet reviewed */
                <form onSubmit={handleReviewSubmit} className="space-y-3">
                  <div>
                    <label className="block text-xs font-bold text-dark-espresso mb-1">Your Rating</label>
                    <div className="flex gap-2 text-xl text-amber-500 cursor-pointer">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button
                          type="button"
                          key={star}
                          onClick={() => setNewRating(star)}
                          className="hover:scale-125 transition-transform"
                        >
                          <FaStar className={star <= newRating ? 'text-amber-500' : 'text-amber-200'} />
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-dark-espresso mb-1">Your Review</label>
                    <textarea
                      rows={3}
                      placeholder="Share your tasting notes, aroma, and brew feedback..."
                      value={newComment}
                      onChange={(e) => setNewComment(e.target.value)}
                      required
                      className="w-full rounded-xl border border-caramel/30 bg-white p-3 text-xs text-dark-espresso focus:outline-none"
                    ></textarea>
                  </div>

                  <button
                    type="submit"
                    disabled={submittingReview}
                    className="w-full rounded-full bg-caramel py-2.5 text-xs font-bold text-cream hover:bg-coffee-brown transition-colors disabled:opacity-50"
                  >
                    {submittingReview ? 'Submitting...' : 'Submit Verified Review'}
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>

        {/* Related Coffees Section */}
        {relatedCoffees.length > 0 && (
          <div>
            <h2 className="heading-serif text-2xl font-bold text-dark-espresso mb-6">
              You Might Also Enjoy
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {relatedCoffees.map((c) => (
                <CoffeeCard key={c._id} coffee={c} />
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default CoffeeDetails;
