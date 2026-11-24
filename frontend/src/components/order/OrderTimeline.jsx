import React from 'react';
import { FaTimesCircle } from 'react-icons/fa';
import { FiShoppingBag, FiTruck, FiCheckCircle } from 'react-icons/fi';

const STEPS = [
  { key: 'Order Placed', label: '1. Order Placed', icon: FiShoppingBag },
  { key: 'Out for Delivery', label: '2. Out for Delivery', icon: FiTruck },
  { key: 'Delivered', label: '3. Delivered', icon: FiCheckCircle },
];

const getNormalizedIndex = (status) => {
  if (status === 'Delivered') return 2;
  if (status === 'Out for Delivery') return 1;
  if (status === 'Cancelled') return -1;
  return 0; // Default: 'Order Placed'
};

const OrderTimeline = ({ currentStatus = 'Order Placed', trackingHistory = [] }) => {
  const isCancelled = currentStatus === 'Cancelled';
  const currentIndex = isCancelled ? -1 : getNormalizedIndex(currentStatus);

  if (isCancelled) {
    return (
      <div className="rounded-2xl bg-red-50 p-6 text-center border border-red-200 text-red-700">
        <FaTimesCircle className="mx-auto h-10 w-10 text-red-500 mb-2" />
        <h4 className="text-base font-bold">This Order Was Cancelled</h4>
        <p className="text-xs mt-1">If you have any questions, please contact our support team.</p>
      </div>
    );
  }

  // Calculate width percentage for the active progress line between circle centers
  // 3 steps: step 0 = 0%, step 1 = 50%, step 2 = 100%
  const progressPercent = currentIndex === 0 ? 0 : currentIndex === 1 ? 50 : 100;

  return (
    <div className="py-6 px-2 sm:px-8">
      {/* Stepper container with single straight line and centered circles */}
      <div className="relative flex items-center justify-between">
        {/* Full background connector line (centered vertically with circles) */}
        <div className="absolute left-6 right-6 top-6 -translate-y-1/2 h-1 bg-caramel/20 z-0" />

        {/* Active progress fill line */}
        <div
          className="absolute left-6 top-6 -translate-y-1/2 h-1 bg-caramel transition-all duration-500 z-0"
          style={{
            width: currentIndex <= 0 ? '0%' : `calc(${progressPercent}% - ${currentIndex === 2 ? '3rem' : '1.5rem'})`,
          }}
        />

        {STEPS.map((stepObj, idx) => {
          const isCompleted = idx <= currentIndex;
          const isCurrent = idx === currentIndex;
          const IconComponent = stepObj.icon;

          return (
            <div key={stepObj.key} className="relative z-10 flex flex-col items-center">
              {/* Circle: exactly 48px by 48px, background colored to sit cleanly over the line */}
              <div
                className={`flex h-12 w-12 items-center justify-center rounded-full border-2 transition-all duration-300 ${
                  isCompleted
                    ? 'border-caramel bg-caramel text-cream shadow-md'
                    : 'border-caramel/30 bg-white text-coffee-brown/40'
                } ${isCurrent ? 'ring-4 ring-caramel/25 scale-110' : ''}`}
              >
                <IconComponent className="h-5 w-5" />
              </div>

              {/* Step label below circle without affecting circle's vertical position */}
              <div className="absolute top-14 flex flex-col items-center w-28 sm:w-36 text-center">
                <span
                  className={`text-xs font-bold whitespace-nowrap ${
                    isCurrent
                      ? 'text-dark-espresso font-extrabold'
                      : isCompleted
                      ? 'text-coffee-brown'
                      : 'text-coffee-brown/50'
                  }`}
                >
                  {stepObj.label}
                </span>
                {isCurrent && (
                  <span className="mt-1 text-[10px] bg-caramel/15 text-dark-espresso font-semibold px-2.5 py-0.5 rounded-full whitespace-nowrap">
                    {idx === 2 ? 'Delivered' : 'In Progress'}
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Spacer for the labels below the circles */}
      <div className="h-14 sm:h-16" />
    </div>
  );
};

export default OrderTimeline;
