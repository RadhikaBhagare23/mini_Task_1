import React, { useState, useEffect } from 'react';
import axios from 'axios';
import Navbar from '../components/Navbar';
import LoadingSpinner from '../components/LoadingSpinner';
import { 
  Users, 
  Store, 
  Star, 
  TrendingUp, 
  UserPlus,
  PlusCircle
} from 'lucide-react';
import toast from 'react-hot-toast';

const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showCreateUser, setShowCreateUser] = useState(false);
  const [showCreateStore, setShowCreateStore] = useState(false);
  const [createUserData, setCreateUserData] = useState({
    name: '',
    email: '',
    password: '',
    address: '',
    role: 'user'
  });
  const [createStoreData, setCreateStoreData] = useState({
    name: '',
    email: '',
    address: '',
    owner_id: ''
  });

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      setLoading(true);
      const response = await axios.get('/api/dashboard/admin');
      setStats(response.data);
    } catch (error) {
      console.error('Error fetching admin stats:', error);
      toast.error('Failed to fetch dashboard data');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateUser = async (e) => {
    e.preventDefault();
    try {
      await axios.post('/api/users', createUserData);
      toast.success('User created successfully!');
      setShowCreateUser(false);
      setCreateUserData({
        name: '',
        email: '',
        password: '',
        address: '',
        role: 'user'
      });
      fetchStats();
    } catch (error) {
      console.error('Error creating user:', error);
      toast.error('Failed to create user');
    }
  };

  const handleCreateStore = async (e) => {
    e.preventDefault();
    try {
      await axios.post('/api/stores', createStoreData);
      toast.success('Store created successfully!');
      setShowCreateStore(false);
      setCreateStoreData({
        name: '',
        email: '',
        address: '',
        owner_id: ''
      });
      fetchStats();
    } catch (error) {
      console.error('Error creating store:', error);
      toast.error('Failed to create store');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="flex justify-center items-center h-96">
          <LoadingSpinner size="lg" />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Admin Dashboard</h1>
          <p className="mt-2 text-gray-600">
            Manage users, stores, and monitor system statistics
          </p>
        </div>

        {/* Quick Actions */}
        <div className="mb-8">
          <div className="flex flex-wrap gap-4">
            <button
              onClick={() => setShowCreateUser(true)}
              className="btn-primary flex items-center space-x-2"
            >
              <UserPlus className="h-4 w-4" />
              <span>Add User</span>
            </button>
            <button
              onClick={() => setShowCreateStore(true)}
              className="btn-primary flex items-center space-x-2"
            >
              <PlusCircle className="h-4 w-4" />
              <span>Add Store</span>
            </button>
          </div>
        </div>

        {/* Statistics */}
        {stats && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <div className="card">
              <div className="flex items-center">
                <div className="p-3 rounded-lg bg-blue-100">
                  <Users className="h-6 w-6 text-blue-600" />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">Total Users</p>
                  <p className="text-2xl font-semibold text-gray-900">{stats.statistics.totalUsers}</p>
                </div>
              </div>
            </div>

            <div className="card">
              <div className="flex items-center">
                <div className="p-3 rounded-lg bg-green-100">
                  <Store className="h-6 w-6 text-green-600" />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">Total Stores</p>
                  <p className="text-2xl font-semibold text-gray-900">{stats.statistics.totalStores}</p>
                </div>
              </div>
            </div>

            <div className="card">
              <div className="flex items-center">
                <div className="p-3 rounded-lg bg-yellow-100">
                  <Star className="h-6 w-6 text-yellow-600" />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">Total Ratings</p>
                  <p className="text-2xl font-semibold text-gray-900">{stats.statistics.totalRatings}</p>
                </div>
              </div>
            </div>

            <div className="card">
              <div className="flex items-center">
                <div className="p-3 rounded-lg bg-purple-100">
                  <TrendingUp className="h-6 w-6 text-purple-600" />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">Recent Activity</p>
                  <p className="text-2xl font-semibold text-gray-900">
                    {stats.statistics.recentUsers + stats.statistics.recentRatings}
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Users by Role */}
        {stats && stats.usersByRole && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
            <div className="card">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Users by Role</h3>
              <div className="space-y-3">
                {stats.usersByRole.map((role, index) => (
                  <div key={index} className="flex items-center justify-between">
                    <span className="text-sm font-medium text-gray-700 capitalize">
                      {role.role.replace('_', ' ')}
                    </span>
                    <span className="text-sm text-gray-500">{role.count}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="card">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Top Rated Stores</h3>
              <div className="space-y-3">
                {stats.topStores && stats.topStores.slice(0, 5).map((store, index) => (
                  <div key={index} className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-900">{store.name}</p>
                      <p className="text-xs text-gray-500">{store.address}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-medium text-gray-900">
                        {parseFloat(store.average_rating).toFixed(1)} ⭐
                      </p>
                      <p className="text-xs text-gray-500">{store.total_ratings} ratings</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Create User Modal */}
        {showCreateUser && (
          <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
            <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
              <div className="mt-3">
                <h3 className="text-lg font-medium text-gray-900 mb-4">Create New User</h3>
                <form onSubmit={handleCreateUser} className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Name</label>
                    <input
                      type="text"
                      required
                      className="input-field"
                      value={createUserData.name}
                      onChange={(e) => setCreateUserData({...createUserData, name: e.target.value})}
                      placeholder="Full name (20-60 characters)"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Email</label>
                    <input
                      type="email"
                      required
                      className="input-field"
                      value={createUserData.email}
                      onChange={(e) => setCreateUserData({...createUserData, email: e.target.value})}
                      placeholder="Email address"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Password</label>
                    <input
                      type="password"
                      required
                      className="input-field"
                      value={createUserData.password}
                      onChange={(e) => setCreateUserData({...createUserData, password: e.target.value})}
                      placeholder="Password (8-16 characters)"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Address</label>
                    <textarea
                      required
                      rows={3}
                      className="input-field"
                      value={createUserData.address}
                      onChange={(e) => setCreateUserData({...createUserData, address: e.target.value})}
                      placeholder="Full address"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Role</label>
                    <select
                      className="input-field"
                      value={createUserData.role}
                      onChange={(e) => setCreateUserData({...createUserData, role: e.target.value})}
                    >
                      <option value="user">User</option>
                      <option value="store_owner">Store Owner</option>
                      <option value="admin">Admin</option>
                    </select>
                  </div>
                  <div className="flex justify-end space-x-3">
                    <button
                      type="button"
                      onClick={() => setShowCreateUser(false)}
                      className="btn-secondary"
                    >
                      Cancel
                    </button>
                    <button type="submit" className="btn-primary">Create User</button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        )}

        {/* Create Store Modal */}
        {showCreateStore && (
          <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
            <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
              <div className="mt-3">
                <h3 className="text-lg font-medium text-gray-900 mb-4">Create New Store</h3>
                <form onSubmit={handleCreateStore} className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Store Name</label>
                    <input
                      type="text"
                      required
                      className="input-field"
                      value={createStoreData.name}
                      onChange={(e) => setCreateStoreData({...createStoreData, name: e.target.value})}
                      placeholder="Store name"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Email</label>
                    <input
                      type="email"
                      required
                      className="input-field"
                      value={createStoreData.email}
                      onChange={(e) => setCreateStoreData({...createStoreData, email: e.target.value})}
                      placeholder="Store email"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Address</label>
                    <textarea
                      required
                      rows={3}
                      className="input-field"
                      value={createStoreData.address}
                      onChange={(e) => setCreateStoreData({...createStoreData, address: e.target.value})}
                      placeholder="Store address"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Owner ID (Optional)</label>
                    <input
                      type="number"
                      className="input-field"
                      value={createStoreData.owner_id}
                      onChange={(e) => setCreateStoreData({...createStoreData, owner_id: e.target.value})}
                      placeholder="Store owner user ID"
                    />
                  </div>
                  <div className="flex justify-end space-x-3">
                    <button
                      type="button"
                      onClick={() => setShowCreateStore(false)}
                      className="btn-secondary"
                    >
                      Cancel
                    </button>
                    <button type="submit" className="btn-primary">Create Store</button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminDashboard;
