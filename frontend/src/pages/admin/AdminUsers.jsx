import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { FiArrowLeft, FiUsers, FiCheckCircle, FiXCircle } from 'react-icons/fi';
import { toast } from 'react-toastify';
import { getAllUsersAdminApi, toggleUserStatusAdminApi } from '../../services/admin.service';

const AdminUsers = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const res = await getAllUsersAdminApi();
      setUsers(res.users || []);
    } catch (err) {
      toast.error('Failed to load users');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleToggleStatus = async (u) => {
    try {
      const nextActive = u.isActive === false ? true : false;
      await toggleUserStatusAdminApi(u._id, nextActive);
      toast.success(`User ${nextActive ? 'activated' : 'deactivated'} successfully`);
      setUsers((prev) =>
        prev.map((item) => (item._id === u._id ? { ...item, isActive: nextActive } : item))
      );
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update user status');
    }
  };

  return (
    <div className="pt-28 pb-16 min-h-screen bg-cream">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <Link to="/admin" className="inline-flex items-center gap-1.5 text-xs font-bold text-caramel hover:underline mb-2">
            <FiArrowLeft className="h-4 w-4" /> Back to Admin Dashboard
          </Link>
          <h1 className="heading-serif text-3xl font-extrabold text-dark-espresso">
            Registered Users ({users.length})
          </h1>
        </div>

        {loading ? (
          <div className="text-center py-16">
            <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-caramel border-t-transparent mb-2"></div>
            <p className="text-xs font-bold text-dark-espresso">Loading users...</p>
          </div>
        ) : users.length === 0 ? (
          <div className="rounded-3xl bg-white p-12 text-center shadow-card border border-caramel/15">
            <FiUsers className="mx-auto h-12 w-12 text-caramel mb-3" />
            <p className="text-sm font-bold text-dark-espresso">No customer accounts found.</p>
          </div>
        ) : (
          <div className="rounded-3xl bg-white shadow-card border border-caramel/15 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-cream/60 border-b border-caramel/15 text-[11px] font-bold text-coffee-brown uppercase tracking-wider">
                    <th className="py-4 px-6">User</th>
                    <th className="py-4 px-6">Phone</th>
                    <th className="py-4 px-6">Joined</th>
                    <th className="py-4 px-6">Status</th>
                    <th className="py-4 px-6 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-cream text-xs">
                  {users.map((u) => {
                    const isActive = u.isActive !== false;
                    return (
                      <tr key={u._id} className="hover:bg-cream/20 transition-colors">
                        <td className="py-4 px-6">
                          <div className="flex items-center gap-3">
                            <img
                              src={u.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=400'}
                              alt=""
                              className="h-9 w-9 rounded-full object-cover border border-caramel/20"
                            />
                            <div>
                              <p className="font-bold text-dark-espresso">{u.name}</p>
                              <p className="text-[11px] text-coffee-brown/70">{u.email}</p>
                            </div>
                          </div>
                        </td>
                        <td className="py-4 px-6 text-coffee-brown/80">{u.phone || '—'}</td>
                        <td className="py-4 px-6 text-coffee-brown/80">
                          {new Date(u.createdAt).toLocaleDateString()}
                        </td>
                        <td className="py-4 px-6">
                          <span
                            className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full ${
                              isActive
                                ? 'bg-green-100 text-green-800'
                                : 'bg-red-100 text-red-800'
                            }`}
                          >
                            {isActive ? 'Active' : 'Deactivated'}
                          </span>
                        </td>
                        <td className="py-4 px-6 text-right">
                          <button
                            onClick={() => handleToggleStatus(u)}
                            className={`inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-[11px] font-bold transition-colors ${
                              isActive
                                ? 'bg-red-100 text-red-700 hover:bg-red-200'
                                : 'bg-green-100 text-green-700 hover:bg-green-200'
                            }`}
                          >
                            {isActive ? (
                              <>
                                <FiXCircle className="h-3.5 w-3.5" /> Deactivate
                              </>
                            ) : (
                              <>
                                <FiCheckCircle className="h-3.5 w-3.5" /> Activate
                              </>
                            )}
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminUsers;
