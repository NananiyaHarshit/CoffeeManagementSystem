import React from 'react';
import { FaStar, FaStarHalfAlt, FaRegStar } from 'react-icons/fa';

const RatingStars = ({ rating = 0, reviewCount, size = 'sm' }) => {
  const numericRating = Number(rating) || 0;
  const stars = [];
  const fullStars = Math.floor(numericRating);
  const hasHalfStar = numericRating % 1 >= 0.5;

  for (let i = 1; i <= 5; i++) {
    if (i <= fullStars && numericRating > 0) {
      stars.push(<FaStar key={i} className="text-amber-500 inline" />);
    } else if (i === fullStars + 1 && hasHalfStar && numericRating > 0) {
      stars.push(<FaStarHalfAlt key={i} className="text-amber-500 inline" />);
    } else {
      stars.push(<FaRegStar key={i} className="text-amber-300/60 inline" />);
    }
  }

  const iconSizes = {
    sm: 'text-xs',
    md: 'text-sm',
    lg: 'text-base',
  };

  return (
    <div className={`flex items-center gap-1.5 ${iconSizes[size]}`}>
      <div className="flex gap-0.5">{stars}</div>
      <span className="font-bold text-dark-espresso text-xs ml-1">
        {numericRating > 0 ? numericRating.toFixed(1) : '0.0'}
      </span>
      {reviewCount !== undefined && (
        <span className="text-xs text-coffee-brown/70 font-medium ml-0.5">
          ({reviewCount} {reviewCount === 1 ? 'review' : 'reviews'})
        </span>
      )}
    </div>
  );
};

export default RatingStars;
