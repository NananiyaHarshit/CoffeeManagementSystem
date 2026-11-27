import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { FiArrowLeft, FiXCircle, FiPackage, FiUser, FiMapPin } from 'react-icons/fi';
import { toast } from 'react-toastify';
import { getAllOrdersAdminApi, cancelOrderAdminApi } from '../../services/admin.service';
import { formatPrice } from '../../utils/formatPrice';

const AdminOrders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchOrders = async () => {
    try {
      setLoading(true);
      const res = await getAllOrdersAdminApi();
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

  const handleCancelOrder = async (orderId) => {
    try {
      const res = await cancelOrderAdminApi(orderId);
      toast.success('Order cancelled successfully');
      setOrders((prev) =>
        prev.map((o) => (o._id === orderId ? { ...o, orderStatus: res.order.orderStatus } : o))
      );
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to cancel order');
    }
  };

  return (
    <div className="pt-28 pb-16 min-h-screen bg-cream">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <Link to="/admin" className="inline-flex items-center gap-1.5 text-xs font-bold text-caramel hover:underline mb-2">
            <FiArrowLeft className="h-4 w-4" /> Back to Admin Dashboard
          </Link>
          <h1 className="heading-serif text-3xl font-extrabold text-dark-espresso">
            All Customer Orders ({orders.length})
          </h1>
        </div>

        {loading ? (
          <div className="text-center py-16">
            <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-caramel border-t-transparent mb-2"></div>
            <p className="text-xs font-bold text-dark-espresso">Loading orders...</p>
          </div>
        ) : orders.length === 0 ? (
          <div className="rounded-3xl bg-white p-12 text-center shadow-card border border-caramel/15">
            <FiPackage className="mx-auto h-12 w-12 text-caramel mb-3" />
            <p className="text-sm font-bold text-dark-espresso">No orders placed yet.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {orders.map((order) => {
              const canCancel = order.orderStatus !== 'Cancelled' && order.orderStatus !== 'Delivered';

              return (
                <div
                  key={order._id}
                  className="rounded-3xl bg-white p-6 shadow-card border border-caramel/15 space-y-4"
                >
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-cream pb-4">
                    <div>
                      <div className="flex flex-wrap items-center gap-3">
                        <span className="text-sm font-bold text-dark-espresso">Order #{order._id}</span>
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
                      <span className="text-xs text-coffee-brown/70">
                        Placed: {new Date(order.createdAt).toLocaleString()}
                      </span>
                    </div>

                    <div className="flex items-center gap-4">
                      <div className="text-right">
                        <span className="text-[10px] text-coffee-brown/70 block uppercase font-bold">Total</span>
                        <span className="text-lg font-extrabold text-dark-espresso">{formatPrice(order.total)}</span>
                      </div>

                      {canCancel && (
                        <button
                          onClick={() => handleCancelOrder(order._id)}
                          className="inline-flex items-center gap-1.5 rounded-full bg-red-100 px-4 py-2 text-xs font-bold text-red-700 hover:bg-red-200 transition-colors"
                        >
                          <FiXCircle className="h-4 w-4" /> Cancel Order
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
                    <div className="rounded-2xl bg-cream/60 p-3.5 border border-caramel/10">
                      <p className="font-bold text-dark-espresso mb-1 flex items-center gap-1.5">
                        <FiUser className="text-caramel" /> Customer
                      </p>
                      <p className="font-semibold text-dark-espresso">{order.user?.name || order.shippingAddress?.fullName}</p>
                      <p className="text-coffee-brown/80">{order.user?.email || order.shippingAddress?.email}</p>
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
                      {order.deliveryPartner && (
                        <p className="mt-1.5 text-[11px] font-bold text-blue-700">
                          Partner: {order.deliveryPartner.name}
                        </p>
                      )}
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

export default AdminOrders;
