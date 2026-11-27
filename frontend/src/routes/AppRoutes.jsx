import React from 'react';
import { Routes, Route } from 'react-router-dom';
import Home from '../pages/Home';
import Coffee from '../pages/Coffee';
import CoffeeDetails from '../pages/CoffeeDetails';
import Menu from '../pages/Menu';
import About from '../pages/About';
import Contact from '../pages/Contact';
import Login from '../pages/Login';
import Register from '../pages/Register';
import Profile from '../pages/Profile';
import Favorites from '../pages/Favorites';
import Cart from '../pages/Cart';
import Checkout from '../pages/Checkout';
import Orders from '../pages/Orders';
import OrderDetails from '../pages/OrderDetails';
import TrackOrder from '../pages/TrackOrder';
import Chat from '../pages/Chat';
import PaymentSuccess from '../pages/PaymentSuccess';
import ProtectedRoute from './ProtectedRoute';

// Admin Pages
import AdminDashboard from '../pages/admin/AdminDashboard';
import AdminCoffees from '../pages/admin/AdminCoffees';
import AdminOrders from '../pages/admin/AdminOrders';
import AdminDeliveryPartners from '../pages/admin/AdminDeliveryPartners';
import AdminUsers from '../pages/admin/AdminUsers';

// Delivery Pages
import DeliveryDashboard from '../pages/delivery/DeliveryDashboard';
import DeliveryOrders from '../pages/delivery/DeliveryOrders';
import DeliveryDeliveries from '../pages/delivery/DeliveryDeliveries';

const AppRoutes = () => {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/coffee" element={<Coffee />} />
      <Route path="/coffee/:id" element={<CoffeeDetails />} />
      <Route path="/menu" element={<Menu />} />
      <Route path="/about" element={<About />} />
      <Route path="/contact" element={<Contact />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      {/* Protected Customer Routes */}
      <Route
        path="/profile"
        element={
          <ProtectedRoute>
            <Profile />
          </ProtectedRoute>
        }
      />
      <Route
        path="/favorites"
        element={
          <ProtectedRoute>
            <Favorites />
          </ProtectedRoute>
        }
      />
      <Route path="/cart" element={<Cart />} />
      <Route
        path="/checkout"
        element={
          <ProtectedRoute>
            <Checkout />
          </ProtectedRoute>
        }
      />
      <Route
        path="/orders"
        element={
          <ProtectedRoute>
            <Orders />
          </ProtectedRoute>
        }
      />
      <Route
        path="/orders/:id"
        element={
          <ProtectedRoute>
            <OrderDetails />
          </ProtectedRoute>
        }
      />
      <Route path="/track-order" element={<TrackOrder />} />
      <Route
        path="/chat"
        element={
          <ProtectedRoute>
            <Chat />
          </ProtectedRoute>
        }
      />
      <Route path="/payment-success" element={<PaymentSuccess />} />

      {/* Protected Admin Routes */}
      <Route
        path="/admin"
        element={
          <ProtectedRoute allowedRoles={['admin']}>
            <AdminDashboard />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/coffees"
        element={
          <ProtectedRoute allowedRoles={['admin']}>
            <AdminCoffees />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/orders"
        element={
          <ProtectedRoute allowedRoles={['admin']}>
            <AdminOrders />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/delivery-partners"
        element={
          <ProtectedRoute allowedRoles={['admin']}>
            <AdminDeliveryPartners />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/users"
        element={
          <ProtectedRoute allowedRoles={['admin']}>
            <AdminUsers />
          </ProtectedRoute>
        }
      />

      {/* Protected Delivery Partner Routes */}
      <Route
        path="/delivery"
        element={
          <ProtectedRoute allowedRoles={['delivery']}>
            <DeliveryDashboard />
          </ProtectedRoute>
        }
      />
      <Route
        path="/delivery/orders"
        element={
          <ProtectedRoute allowedRoles={['delivery']}>
            <DeliveryOrders />
          </ProtectedRoute>
        }
      />
      <Route
        path="/delivery/deliveries"
        element={
          <ProtectedRoute allowedRoles={['delivery']}>
            <DeliveryDeliveries />
          </ProtectedRoute>
        }
      />

      <Route path="*" element={<Home />} />
    </Routes>
  );
};

export default AppRoutes;
