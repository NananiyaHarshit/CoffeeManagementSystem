import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { FiArrowLeft, FiPackage, FiMapPin, FiUser, FiCheckCircle, FiTruck } from 'react-icons/fi';
import { toast } from 'react-toastify';
import {
  getAvailableOrdersDeliveryApi,
  takeOrderDeliveryApi,
} from '../../services/delivery.service';
import useAuth from '../../hooks/useAuth';
import { formatPrice } from '../../utils/formatPrice';

const DeliveryOrders = () => {
  const { user } = useAuth();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchOrders = async () => {
    try {
      setLoading(true);
      const res = await getAvailableOrdersDeliveryApi();
      setOrders(res.orders || []);
    } catch (err) {
      toast.error('Failed to load orders');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const handleTakeOrder = async (orderId) => {
    try {
      const res = await takeOrderDeliveryApi(orderId);
      toast.success('Order taken! Go to Delivery page to update status.');
      setOrders((prev) =>
        prev.map((o) => (o._id === orderId ? res.order : o))
      );
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not take order');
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
              All Orders ({orders.length})
            </h1>
          </div>

          <Link
            to="/delivery/deliveries"
            className="inline-flex items-center gap-2 rounded-full bg-caramel px-5 py-2.5 text-xs font-bold text-cream shadow-sm hover:bg-coffee-brown transition-colors self-start sm:self-auto"
          >
            <FiTruck className="h-4 w-4" /> Go to My Deliveries
          </Link>
        </div>

        {loading ? (
          <div className="text-center py-16">
            <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-caramel border-t-transparent mb-2"></div>
            <p className="text-xs font-bold text-dark-espresso">Loading orders...</p>
          </div>
        ) : orders.length === 0 ? (
          <div className="rounded-3xl bg-white p-12 text-center shadow-card border border-caramel/15">
            <FiPackage className="mx-auto h-12 w-12 text-caramel mb-3" />
            <p className="text-sm font-bold text-dark-espresso">No orders available.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {orders.map((order) => {
              const partnerId = order.deliveryPartner?._id || order.deliveryPartner;
              const isAssignedToMe = partnerId && (partnerId === user?.id || partnerId === user?._id);
              const isAssignedToOther = partnerId && !isAssignedToMe;
              const isClosed = order.orderStatus === 'Cancelled' || order.orderStatus === 'Delivered';

              return (
                <div
                  key={order._id}
                  className="rounded-3xl bg-white p-6 shadow-card border border-caramel/15 space-y-4"
                >
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-cream pb-4">
                    <div>
                      <div className="flex flex-wrap items-center gap-3">
                        <span className="text-sm font-bold text-dark-espresso">
                          Placed {new Date(order.createdAt).toLocaleString()}
                        </span>
                        <span
                          className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full ${
                            order.orderStatus === 'Delivered'
                              ? 'bg-green-100 text-green-800'
                              : order.orderStatus === 'Cancelled'
                              ? 'bg-red-100 text-red-800'
                              : order.orderStatus === 'Out for Delivery'
                              ? 'bg-blue-100 text-blue-800'
                              : 'bg-amber-100 text-amber-800'
                          }`}
                        >
                          {order.orderStatus}
                        </span>
                      </div>
                      <p className="text-xs text-coffee-brown/70 mt-1">
                        Total: <span className="font-bold text-dark-espresso">{formatPrice(order.total)}</span> ({order.paymentMethod})
                      </p>
                    </div>

                    <div>
                      {isAssignedToMe ? (
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-green-100 px-4 py-2 text-xs font-bold text-green-800">
                          <FiCheckCircle className="h-4 w-4" /> Taken by You
                        </span>
                      ) : isAssignedToOther ? (
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-gray-100 px-4 py-2 text-xs font-bold text-gray-700">
                          Assigned to {order.deliveryPartner?.name || 'Another Partner'}
                        </span>
                      ) : isClosed ? (
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-gray-100 px-4 py-2 text-xs font-bold text-gray-600">
                          {order.orderStatus}
                        </span>
                      ) : (
                        <button
                          onClick={() => handleTakeOrder(order._id)}
                          className="inline-flex items-center gap-1.5 rounded-full bg-caramel px-6 py-2.5 text-xs font-bold text-cream shadow-md hover:bg-coffee-brown transition-colors"
                        >
                          <FiTruck className="h-4 w-4" /> Take Order
                        </button>
                      )}
                    </div>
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
                        <FiMapPin className="text-caramel" /> Delivery Address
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

export default DeliveryOrders;
