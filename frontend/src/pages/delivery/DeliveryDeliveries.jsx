import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { FiArrowLeft, FiTruck, FiCheckCircle, FiMapPin, FiUser, FiPackage } from 'react-icons/fi';
import { toast } from 'react-toastify';
import {
  getMyDeliveriesApi,
  updateDeliveryStatusApi,
} from '../../services/delivery.service';
import { formatPrice } from '../../utils/formatPrice';

const DeliveryDeliveries = () => {
  const [deliveries, setDeliveries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);

  const fetchDeliveries = async () => {
    try {
      setLoading(true);
      const res = await getMyDeliveriesApi();
      setDeliveries(res.orders || []);
    } catch (err) {
      toast.error('Failed to load your deliveries');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDeliveries();
  }, []);

  const handleUpdateStatus = async (orderId, newStatus) => {
    try {
      setUpdatingId(orderId);
      const res = await updateDeliveryStatusApi(orderId, newStatus);
      toast.success(`Order status updated to "${newStatus}"`);
      setDeliveries((prev) =>
        prev.map((o) => (o._id === orderId ? { ...o, orderStatus: res.order.orderStatus } : o))
      );
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update status');
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <div className="pt-28 pb-16 min-h-screen bg-cream">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div>
            <Link to="/delivery" className="inline-flex items-center gap-1.5 text-xs font-bold text-caramel hover:underline mb-2">
              <FiArrowLeft className="h-4 w-4" /> Back to Delivery Dashboard
            </Link>
            <h1 className="heading-serif text-3xl font-extrabold text-dark-espresso">
              My Deliveries ({deliveries.length})
            </h1>
          </div>

          <Link
            to="/delivery/orders"
            className="inline-flex items-center gap-2 rounded-full border border-caramel/30 bg-white px-5 py-2.5 text-xs font-bold text-dark-espresso hover:bg-caramel/10 transition-colors self-start sm:self-auto"
          >
            Browse Available Orders
          </Link>
        </div>

        {loading ? (
          <div className="text-center py-16">
            <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-caramel border-t-transparent mb-2"></div>
            <p className="text-xs font-bold text-dark-espresso">Loading your deliveries...</p>
          </div>
        ) : deliveries.length === 0 ? (
          <div className="rounded-3xl bg-white p-12 text-center shadow-card border border-caramel/15 max-w-md mx-auto">
            <FiTruck className="mx-auto h-12 w-12 text-caramel mb-3" />
            <h3 className="heading-serif text-lg font-bold text-dark-espresso">No Assigned Deliveries</h3>
            <p className="text-xs text-coffee-brown/80 mt-1 mb-5">
              Go to the Orders page to take an order for delivery.
            </p>
            <Link
              to="/delivery/orders"
              className="inline-flex items-center gap-2 rounded-full bg-caramel px-6 py-2.5 text-xs font-bold text-cream hover:bg-coffee-brown transition-colors"
            >
              Take Orders
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {deliveries.map((order) => {
              const isOutForDelivery = order.orderStatus === 'Out for Delivery';
              const isDelivered = order.orderStatus === 'Delivered';
              const isCancelled = order.orderStatus === 'Cancelled';

              return (
                <div
                  key={order._id}
                  className="rounded-3xl bg-white p-6 shadow-card border border-caramel/15 space-y-5"
                >
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-cream pb-4">
                    <div>
                      <div className="flex flex-wrap items-center gap-3">
                        <span className="text-sm font-bold text-dark-espresso">
                          Placed {new Date(order.createdAt).toLocaleString()}
                        </span>
                        <span
                          className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full ${
                            isDelivered
                              ? 'bg-green-100 text-green-800'
                              : isCancelled
                              ? 'bg-red-100 text-red-800'
                              : isOutForDelivery
                              ? 'bg-blue-100 text-blue-800'
                              : 'bg-amber-100 text-amber-800'
                          }`}
                        >
                          {order.orderStatus}
                        </span>
                      </div>
                      <p className="text-xs text-coffee-brown/70 mt-1">
                        Total Amount: <span className="font-bold text-dark-espresso">{formatPrice(order.total)}</span> ({order.paymentMethod})
                      </p>
                    </div>

                    {/* 2 Delivery Status Action Buttons */}
                    {!isCancelled && (
                      <div className="flex flex-wrap items-center gap-3">
                        <button
                          onClick={() => handleUpdateStatus(order._id, 'Out for Delivery')}
                          disabled={updatingId === order._id || isOutForDelivery || isDelivered}
                          className={`inline-flex items-center gap-1.5 rounded-full px-5 py-2.5 text-xs font-bold transition-all ${
                            isOutForDelivery
                              ? 'bg-blue-600 text-white shadow-sm'
                              : isDelivered
                              ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                              : 'bg-blue-100 text-blue-800 hover:bg-blue-200'
                          }`}
                        >
                          <FiTruck className="h-4 w-4" />
                          Out for Delivery
                        </button>

                        <button
                          onClick={() => handleUpdateStatus(order._id, 'Delivered')}
                          disabled={updatingId === order._id || isDelivered}
                          className={`inline-flex items-center gap-1.5 rounded-full px-5 py-2.5 text-xs font-bold transition-all ${
                            isDelivered
                              ? 'bg-green-600 text-white shadow-sm'
                              : 'bg-green-100 text-green-800 hover:bg-green-200'
                          }`}
                        >
                          <FiCheckCircle className="h-4 w-4" />
                          Delivered
                        </button>
                      </div>
                    )}
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
                    <div className="rounded-2xl bg-cream/60 p-3.5 border border-caramel/10">
                      <p className="font-bold text-dark-espresso mb-1 flex items-center gap-1.5">
                        <FiUser className="text-caramel" /> Customer
                      </p>
                      <p className="font-semibold text-dark-espresso">{order.shippingAddress?.fullName}</p>
                      <p className="text-coffee-brown/80">{order.shippingAddress?.phone}</p>
                    </div>

                    <div className="rounded-2xl bg-cream/60 p-3.5 border border-caramel/10">
                      <p className="font-bold text-dark-espresso mb-1 flex items-center gap-1.5">
                        <FiMapPin className="text-caramel" /> Delivery Destination
                      </p>
                      <p className="text-coffee-brown/80">{order.shippingAddress?.address}</p>
                      <p className="text-coffee-brown/80">
                        {order.shippingAddress?.city}, {order.shippingAddress?.state} - {order.shippingAddress?.postalCode}
                      </p>
                    </div>

                    <div className="rounded-2xl bg-cream/60 p-3.5 border border-caramel/10">
                      <p className="font-bold text-dark-espresso mb-1 flex items-center gap-1.5">
                        <FiPackage className="text-caramel" /> Items ({order.items.length})
                      </p>
                      <div className="space-y-1 max-h-24 overflow-y-auto">
                        {order.items.map((item, idx) => (
                          <div key={idx} className="flex justify-between">
                            <span className="text-dark-espresso">{item.name} x {item.quantity}</span>
                            <span className="font-bold text-dark-espresso">{formatPrice(item.price * item.quantity)}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default DeliveryDeliveries;
