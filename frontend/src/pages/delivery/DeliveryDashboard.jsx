import React from 'react';
import { Link } from 'react-router-dom';
import { FaClipboardList, FaTruck } from 'react-icons/fa';
import { FiArrowRight } from 'react-icons/fi';
import useAuth from '../../hooks/useAuth';

const DeliveryDashboard = () => {
  const { user } = useAuth();

  const cards = [
    {
      title: 'Orders',
      description: 'View all incoming customer orders and take available orders for delivery.',
      icon: FaClipboardList,
      path: '/delivery/orders',
      color: 'bg-amber-50 text-caramel border-caramel/20',
      actionLabel: 'Browse & Take Orders',
    },
    {
      title: 'Delivery',
      description: 'View your assigned deliveries and update order status (Out for Delivery / Delivered).',
      icon: FaTruck,
      path: '/delivery/deliveries',
      color: 'bg-blue-50 text-blue-600 border-blue-200',
      actionLabel: 'Manage Deliveries',
    },
  ];

  return (
    <div className="pt-28 pb-16 min-h-screen bg-cream">
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-10">
          <span className="text-xs font-bold text-caramel uppercase tracking-widest">
            Delivery Partner Portal
          </span>
          <h1 className="heading-serif text-3xl sm:text-4xl font-extrabold text-dark-espresso mt-1">
            Welcome, {user?.name || 'Delivery Partner'}
          </h1>
          <p className="text-xs sm:text-sm text-coffee-brown/80 mt-2">
            Pick up new orders or update the live delivery status for your active deliveries.
          </p>
        </div>

        {/* 2 Dashboard Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          {cards.map((card) => {
            const Icon = card.icon;
            return (
              <Link
                key={card.path}
                to={card.path}
                className="group rounded-3xl bg-white p-7 shadow-card border border-caramel/15 transition-all duration-300 hover:-translate-y-1.5 hover:shadow-hover flex flex-col justify-between"
              >
                <div>
                  <div className={`inline-flex h-14 w-14 items-center justify-center rounded-2xl border mb-5 ${card.color}`}>
                    <Icon className="h-6 w-6" />
                  </div>
                  <h2 className="heading-serif text-xl font-bold text-dark-espresso group-hover:text-caramel transition-colors">
                    {card.title}
                  </h2>
                  <p className="text-xs sm:text-sm text-coffee-brown/80 mt-2 leading-relaxed">
                    {card.description}
                  </p>
                </div>

                <div className="mt-6 pt-4 border-t border-cream flex items-center justify-between text-xs font-bold text-caramel">
                  <span>{card.actionLabel}</span>
                  <FiArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default DeliveryDashboard;
