import React from 'react';
import { useAuth } from '../contexts/AuthContext';
import Navbar from '../components/Navbar';
import { 
  Store, 
  Star, 
  Users, 
  BarChart3, 
  TrendingUp,
  Award,
  Clock
} from 'lucide-react';

const Dashboard = () => {
  const { user, isAdmin, isStoreOwner } = useAuth();

  const getWelcomeMessage = () => {
    if (isAdmin) {
      return "Welcome to the Admin Dashboard";
    } else if (isStoreOwner) {
      return "Welcome to your Store Owner Dashboard";
    } else {
      return "Welcome to the Store Rating System";
    }
  };

  const getQuickActions = () => {
    const actions = [
      {
        title: "Browse Stores",
        description: "View and rate stores",
        icon: Store,
        path: "/stores",
        color: "bg-blue-500"
      },
      {
        title: "My Ratings",
        description: "View your submitted ratings",
        icon: Star,
        path: "/my-ratings",
        color: "bg-yellow-500"
      }
    ];

    if (isAdmin) {
      actions.push(
        {
          title: "Admin Panel",
          description: "Manage users and stores",
          icon: BarChart3,
          path: "/admin",
          color: "bg-red-500"
        },
        {
          title: "User Management",
          description: "View and manage users",
          icon: Users,
          path: "/users",
          color: "bg-green-500"
        }
      );
    }

    if (isStoreOwner) {
      actions.push({
        title: "My Stores",
        description: "Manage your stores and view ratings",
        icon: BarChart3,
        path: "/store-owner",
        color: "bg-purple-500"
      });
    }

    return actions;
  };

  const getStats = () => {
    if (isAdmin) {
      return [
        {
          title: "Total Users",
          value: "Loading...",
          icon: Users,
          color: "text-blue-600",
          bgColor: "bg-blue-100"
        },
        {
          title: "Total Stores",
          value: "Loading...",
          icon: Store,
          color: "text-green-600",
          bgColor: "bg-green-100"
        },
        {
          title: "Total Ratings",
          value: "Loading...",
          icon: Star,
          color: "text-yellow-600",
          bgColor: "bg-yellow-100"
        },
        {
          title: "Average Rating",
          value: "Loading...",
          icon: TrendingUp,
          color: "text-purple-600",
          bgColor: "bg-purple-100"
        }
      ];
    } else if (isStoreOwner) {
      return [
        {
          title: "My Stores",
          value: "Loading...",
          icon: Store,
          color: "text-blue-600",
          bgColor: "bg-blue-100"
        },
        {
          title: "Total Ratings",
          value: "Loading...",
          icon: Star,
          color: "text-yellow-600",
          bgColor: "bg-yellow-100"
        },
        {
          title: "Average Rating",
          value: "Loading...",
          icon: TrendingUp,
          color: "text-green-600",
          bgColor: "bg-green-100"
        },
        {
          title: "Recent Activity",
          value: "Loading...",
          icon: Clock,
          color: "text-purple-600",
          bgColor: "bg-purple-100"
        }
      ];
    } else {
      return [
        {
          title: "Stores Rated",
          value: "Loading...",
          icon: Star,
          color: "text-yellow-600",
          bgColor: "bg-yellow-100"
        },
        {
          title: "Available Stores",
          value: "Loading...",
          icon: Store,
          color: "text-blue-600",
          bgColor: "bg-blue-100"
        },
        {
          title: "Average Rating Given",
          value: "Loading...",
          icon: TrendingUp,
          color: "text-green-600",
          bgColor: "bg-green-100"
        },
        {
          title: "Last Activity",
          value: "Loading...",
          icon: Clock,
          color: "text-purple-600",
          bgColor: "bg-purple-100"
        }
      ];
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">{getWelcomeMessage()}</h1>
          <p className="mt-2 text-gray-600">
            Hello {user?.name}, here's what's happening with your account today.
          </p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {getStats().map((stat, index) => {
            const Icon = stat.icon;
            return (
              <div key={index} className="card">
                <div className="flex items-center">
                  <div className={`p-3 rounded-lg ${stat.bgColor}`}>
                    <Icon className={`h-6 w-6 ${stat.color}`} />
                  </div>
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-600">{stat.title}</p>
                    <p className="text-2xl font-semibold text-gray-900">{stat.value}</p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Quick Actions */}
        <div className="mb-8">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Quick Actions</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {getQuickActions().map((action, index) => {
              const Icon = action.icon;
              return (
                <a
                  key={index}
                  href={action.path}
                  className="card hover:shadow-md transition-shadow duration-200 cursor-pointer"
                >
                  <div className="flex items-center">
                    <div className={`p-3 rounded-lg ${action.color}`}>
                      <Icon className="h-6 w-6 text-white" />
                    </div>
                    <div className="ml-4">
                      <h3 className="text-lg font-medium text-gray-900">{action.title}</h3>
                      <p className="text-sm text-gray-600">{action.description}</p>
                    </div>
                  </div>
                </a>
              );
            })}
          </div>
        </div>

        {/* Recent Activity */}
        <div className="card">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Recent Activity</h2>
          <div className="space-y-4">
            <div className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg">
              <div className="p-2 bg-blue-100 rounded-lg">
                <Award className="h-4 w-4 text-blue-600" />
              </div>
              <div>
                <p className="text-sm font-medium text-gray-900">Welcome to the platform!</p>
                <p className="text-xs text-gray-500">You've successfully logged in</p>
              </div>
            </div>
            
            {isAdmin && (
              <div className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg">
                <div className="p-2 bg-green-100 rounded-lg">
                  <Users className="h-4 w-4 text-green-600" />
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-900">Admin privileges active</p>
                  <p className="text-xs text-gray-500">You can manage users and stores</p>
                </div>
              </div>
            )}

            {isStoreOwner && (
              <div className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg">
                <div className="p-2 bg-purple-100 rounded-lg">
                  <Store className="h-4 w-4 text-purple-600" />
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-900">Store owner dashboard available</p>
                  <p className="text-xs text-gray-500">Manage your stores and view ratings</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
