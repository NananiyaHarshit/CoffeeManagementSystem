import React from 'react';
import { Link } from 'react-router-dom';
import { FaCoffee, FaTruck, FaClipboardList, FaUsers } from 'react-icons/fa';
import { FiArrowRight } from 'react-icons/fi';
import useAuth from '../../hooks/useAuth';

const AdminDashboard = () => {
  const { user } = useAuth();

  const cards = [
    {
      title: 'Add and Manage Coffee',
      description: 'Add new artisanal coffees, edit details, and activate or deactivate menu items.',
      icon: FaCoffee,
      path: '/admin/coffees',
      color: 'bg-amber-50 text-caramel border-caramel/20',
      actionLabel: 'Manage Coffees',
    },
    {
      title: 'Delivery Partners',
      description: 'Add new delivery partners, update partner details, or remove delivery accounts.',
      icon: FaTruck,
      path: '/admin/delivery-partners',
      color: 'bg-blue-50 text-blue-600 border-blue-200',
      actionLabel: 'Manage Partners',
    },
    {
      title: 'Show Orders',
      description: 'View all customer orders in real time and cancel orders when needed.',
      icon: FaClipboardList,
      path: '/admin/orders',
      color: 'bg-emerald-50 text-emerald-600 border-emerald-200',
      actionLabel: 'View All Orders',
    },
    {
      title: 'Show All Users',
      description: 'Browse registered customer accounts and activate or deactivate users.',
      icon: FaUsers,
      path: '/admin/users',
      color: 'bg-purple-50 text-purple-600 border-purple-200',
      actionLabel: 'Manage Users',
    },
  ];

  return (
    <div className="pt-28 pb-16 min-h-screen bg-cream">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* Header */}
        {/* <div className="mb-10">
          <span className="text-xs font-bold text-caramel uppercase tracking-widest">
            Administrator Control Center
          </span>
          <h1 className="heading-serif text-3xl sm:text-4xl font-extrabold text-dark-espresso mt-1">
            Welcome, {user?.name || 'Admin'}
          </h1>
          <p className="text-xs sm:text-sm text-coffee-brown/80 mt-2">
            Select a management module below to control your coffee catalog, orders, delivery partners, and users.
          </p>
        </div> */}

        {/* 4 Dashboard Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-2 gap-6">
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

export default AdminDashboard;
