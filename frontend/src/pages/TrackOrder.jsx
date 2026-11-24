import React, { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { FiTruck, FiPackage, FiMapPin, FiClock, FiShoppingBag, FiArrowRight } from 'react-icons/fi';
import OrderTimeline from '../components/order/OrderTimeline';
import { trackOrderApi, getMyOrdersApi } from '../services/order.service';
import useAuth from '../hooks/useAuth';
import { formatPrice } from '../utils/formatPrice';

const TrackOrder = () => {
  const { user } = useAuth();
  const [searchParams] = useSearchParams();

  const [trackingData, setTrackingData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [hasNoOrders, setHasNoOrders] = useState(false);

  useEffect(() => {
    const loadTracking = async () => {
      setLoading(true);
      setHasNoOrders(false);

      // If ?id= is in URL, fetch that order directly
      const paramId = searchParams.get('id');
      if (paramId) {
        try {
          const res = await trackOrderApi(paramId);
          setTrackingData(res.tracking);
        } catch (err) {
          console.error('Error fetching order by ID:', err);
          setTrackingData(null);
        } finally {
          setLoading(false);
        }
        return;
      }

      // If user is logged in, automatically load their latest order
      if (user) {
        try {
          const res = await getMyOrdersApi();
          const orders = res.orders || [];

          if (orders.length > 0) {
            // Automatically track the latest order
            const latestOrder = orders[0];
            const trackRes = await trackOrderApi(latestOrder._id);
            setTrackingData(trackRes.tracking);
          } else {
            setHasNoOrders(true);
            setTrackingData(null);
          }
        } catch (err) {
          console.error('Failed to load user orders:', err);
          setTrackingData(null);
        } finally {
          setLoading(false);
        }
      } else {
        setLoading(false);
      }
    };

    loadTracking();
  }, [user, searchParams]);

  return (
    <div className="pt-24 pb-16 min-h-screen bg-cream">
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        {/* Page Header */}
        <div className="text-center max-w-xl mx-auto mb-8">
          <span className="text-xs font-bold text-caramel uppercase tracking-widest">Live Delivery Status</span>
          <h1 className="heading-serif text-3xl font-extrabold text-dark-espresso mt-1">
            Track Your Order
          </h1>
          <p className="text-xs text-coffee-brown/80 mt-2">
            Real-time status updates directly from our roastery and courier team.
          </p>
        </div>

        {/* Loading Spinner */}
        {loading && (
          <div className="text-center py-16">
            <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-caramel border-t-transparent mb-2"></div>
            <p className="text-xs font-bold text-dark-espresso">Loading your order tracking...</p>
          </div>
        )}

        {/* If user is not logged in and didn't provide an order in URL */}
        {!loading && !user && !trackingData && (
          <div className="rounded-3xl bg-white p-10 text-center shadow-card border border-caramel/15 max-w-md mx-auto">
            <FiTruck className="mx-auto h-12 w-12 text-caramel mb-3" />
            <h3 className="heading-serif text-lg font-bold text-dark-espresso">Sign In To Track Your Order</h3>
            <p className="text-xs text-coffee-brown/80 mt-1 mb-6">
              Please log in to your Brew Haven account to view your live order tracking.
            </p>
            <Link
              to="/login"
              className="inline-flex items-center gap-2 rounded-full bg-caramel px-7 py-2.5 text-xs font-bold text-cream hover:bg-coffee-brown transition-colors shadow-sm"
            >
              Sign In Now <FiArrowRight className="h-4 w-4" />
            </Link>
          </div>
        )}

        {/* If user is logged in but hasn't placed any order */}
        {!loading && user && hasNoOrders && (
          <div className="rounded-3xl bg-white p-10 text-center shadow-card border border-caramel/15 max-w-md mx-auto">
            <FiShoppingBag className="mx-auto h-12 w-12 text-caramel mb-3" />
            <h3 className="heading-serif text-lg font-bold text-dark-espresso">No Orders Placed Yet</h3>
            <p className="text-xs text-coffee-brown/80 mt-1 mb-6">
              You haven't placed any coffee orders yet. Browse our menu to start your first order!
            </p>
            <Link
              to="/coffee"
              className="inline-flex items-center gap-2 rounded-full bg-caramel px-7 py-2.5 text-xs font-bold text-cream hover:bg-coffee-brown transition-colors shadow-sm"
            >
              Explore Coffee Menu <FiArrowRight className="h-4 w-4" />
            </Link>
          </div>
        )}

        {/* Tracking Details View */}
        {!loading && trackingData && (
          <div className="space-y-6">
            <div className="rounded-3xl bg-white p-6 sm:p-8 shadow-card border border-caramel/15 space-y-6">
              {/* Top Overview Bar without Order ID */}
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-cream pb-4">
                <div>
                  <span className="text-xs text-coffee-brown/70 font-bold block uppercase tracking-wider">
                    Order Status
                  </span>
                  <h2 className="heading-serif text-lg sm:text-xl font-bold text-dark-espresso">
                    Placed on{' '}
                    {new Date(trackingData.createdAt).toLocaleDateString([], {
                      month: 'short',
                      day: 'numeric',
                      year: 'numeric',
                    })}{' '}
                    at{' '}
                    {new Date(trackingData.createdAt).toLocaleTimeString([], {
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </h2>
                </div>

                <div className="flex items-center gap-2 rounded-2xl bg-cream px-4 py-2 border border-caramel/20">
                  <FiClock className="h-4 w-4 text-caramel" />
                  <div>
                    <span className="text-[10px] text-coffee-brown/70 block uppercase font-bold">Est. Delivery</span>
                    <span className="text-xs font-extrabold text-dark-espresso">{trackingData.estimatedDelivery || '30-45 mins'}</span>
                  </div>
                </div>
              </div>

              {/* Perfectly In-Line 3-State Order Timeline */}
              <OrderTimeline currentStatus={trackingData.orderStatus} trackingHistory={trackingData.trackingHistory} />

              {/* Details Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4 border-t border-cream">
                {/* Shipping Destination */}
                <div className="rounded-2xl bg-cream p-4 border border-caramel/15">
                  <h4 className="heading-serif text-sm font-bold text-dark-espresso mb-2 flex items-center gap-1.5">
                    <FiMapPin className="h-4 w-4 text-caramel" /> Shipping Destination
                  </h4>
                  <p className="text-xs font-bold text-dark-espresso">{trackingData.shippingAddress.fullName}</p>
                  <p className="text-xs text-coffee-brown/80 mt-1">{trackingData.shippingAddress.address}</p>
                  <p className="text-xs text-coffee-brown/80">
                    {trackingData.shippingAddress.city}, {trackingData.shippingAddress.state} - {trackingData.shippingAddress.postalCode}
                  </p>
                  <p className="text-xs text-coffee-brown/80 mt-1">Phone: {trackingData.shippingAddress.phone}</p>
                </div>

                {/* Items Summary */}
                <div className="rounded-2xl bg-cream p-4 border border-caramel/15">
                  <h4 className="heading-serif text-sm font-bold text-dark-espresso mb-2 flex items-center gap-1.5">
                    <FiPackage className="h-4 w-4 text-caramel" /> Items ({trackingData.items.length})
                  </h4>
                  <div className="space-y-2 max-h-36 overflow-y-auto pr-1">
                    {trackingData.items.map((item, idx) => (
                      <div key={idx} className="flex justify-between items-center text-xs">
                        <div className="flex items-center gap-2">
                          {item.image && (
                            <img src={item.image} alt="" className="h-7 w-7 rounded-md object-cover bg-white" />
                          )}
                          <span className="text-dark-espresso font-medium">
                            {item.name} <span className="text-coffee-brown/70">({item.size}) x {item.quantity}</span>
                          </span>
                        </div>
                        <span className="font-bold text-dark-espresso">{formatPrice(item.price * item.quantity)}</span>
                      </div>
                    ))}
                  </div>
                  <div className="mt-3 pt-2 border-t border-caramel/20 flex justify-between text-xs font-bold text-dark-espresso">
                    <span>Total Amount</span>
                    <span>{formatPrice(trackingData.total)}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default TrackOrder;
