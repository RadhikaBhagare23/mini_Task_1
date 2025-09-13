import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import Navbar from '../components/Navbar';
import LoadingSpinner from '../components/LoadingSpinner';
import { 
  Star, 
  Store, 
  MapPin,
  ChevronLeft,
  ChevronRight,
  SortAsc,
  SortDesc,
  Trash2
} from 'lucide-react';
import toast from 'react-hot-toast';

const MyRatings = () => {
  const [ratings, setRatings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [sortBy, setSortBy] = useState('created_at');
  const [sortOrder, setSortOrder] = useState('desc');
  const [currentPage, setCurrentPage] = useState(1);
  const [pagination, setPagination] = useState({});

  const fetchRatings = useCallback(async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams({
        page: currentPage,
        limit: 10,
        sortBy,
        sortOrder
      });

      const response = await axios.get(`/api/ratings/my/all?${params}`);
      setRatings(response.data.ratings);
      setPagination(response.data.pagination);
    } catch (error) {
      console.error('Error fetching ratings:', error);
      toast.error('Failed to fetch ratings');
    } finally {
      setLoading(false);
    }
  }, [currentPage, sortBy, sortOrder]);

  useEffect(() => {
    fetchRatings();
  }, [fetchRatings]);

  const handleSort = (field) => {
    if (sortBy === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(field);
      setSortOrder('asc');
    }
    setCurrentPage(1);
  };

  const handleDeleteRating = async (ratingId) => {
    if (window.confirm('Are you sure you want to delete this rating?')) {
      try {
        await axios.delete(`/api/ratings/${ratingId}`);
        toast.success('Rating deleted successfully!');
        fetchRatings();
      } catch (error) {
        console.error('Error deleting rating:', error);
        toast.error('Failed to delete rating');
      }
    }
  };

  const renderStars = (rating) => {
    const stars = [];
    for (let i = 1; i <= 5; i++) {
      stars.push(
        <Star
          key={i}
          className={`h-4 w-4 ${
            i <= rating ? 'text-yellow-400 fill-current' : 'text-gray-300'
          }`}
        />
      );
    }
    return stars;
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">My Ratings</h1>
          <p className="mt-2 text-gray-600">
            View and manage all your submitted ratings
          </p>
        </div>

        {/* Sort Options */}
        <div className="card mb-6">
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => handleSort('created_at')}
              className={`btn-secondary flex items-center space-x-1 ${
                sortBy === 'created_at' ? 'bg-primary-100 text-primary-800' : ''
              }`}
            >
              <span>Date</span>
              {sortBy === 'created_at' && (
                sortOrder === 'asc' ? <SortAsc className="h-4 w-4" /> : <SortDesc className="h-4 w-4" />
              )}
            </button>
            
            <button
              onClick={() => handleSort('rating')}
              className={`btn-secondary flex items-center space-x-1 ${
                sortBy === 'rating' ? 'bg-primary-100 text-primary-800' : ''
              }`}
            >
              <span>Rating</span>
              {sortBy === 'rating' && (
                sortOrder === 'asc' ? <SortAsc className="h-4 w-4" /> : <SortDesc className="h-4 w-4" />
              )}
            </button>
            
            <button
              onClick={() => handleSort('store_name')}
              className={`btn-secondary flex items-center space-x-1 ${
                sortBy === 'store_name' ? 'bg-primary-100 text-primary-800' : ''
              }`}
            >
              <span>Store Name</span>
              {sortBy === 'store_name' && (
                sortOrder === 'asc' ? <SortAsc className="h-4 w-4" /> : <SortDesc className="h-4 w-4" />
              )}
            </button>
          </div>
        </div>

        {/* Ratings List */}
        {loading ? (
          <div className="flex justify-center py-12">
            <LoadingSpinner size="lg" />
          </div>
        ) : ratings.length === 0 ? (
          <div className="text-center py-12">
            <Star className="mx-auto h-12 w-12 text-gray-400" />
            <h3 className="mt-2 text-sm font-medium text-gray-900">No ratings found</h3>
            <p className="mt-1 text-sm text-gray-500">
              You haven't rated any stores yet. Start by browsing stores and submitting ratings.
            </p>
          </div>
        ) : (
          <div className="space-y-6">
            {ratings.map((rating) => (
              <div key={rating.id} className="card hover:shadow-md transition-shadow duration-200">
                <div className="flex items-start justify-between">
                  <div className="flex items-start space-x-4">
                    <div className="p-3 bg-blue-100 rounded-lg">
                      <Store className="h-6 w-6 text-blue-600" />
                    </div>
                    <div className="flex-1">
                      <h3 className="text-lg font-semibold text-gray-900">{rating.store_name}</h3>
                      <div className="flex items-center space-x-1 text-sm text-gray-500 mt-1">
                        <MapPin className="h-4 w-4" />
                        <span>{rating.store_address}</span>
                      </div>
                      
                      <div className="mt-4 flex items-center space-x-4">
                        <div className="flex items-center space-x-2">
                          <span className="text-sm font-medium text-gray-700">Your Rating:</span>
                          <div className="flex items-center space-x-1">
                            {renderStars(rating.rating)}
                          </div>
                          <span className="text-sm text-gray-600">({rating.rating}/5)</span>
                        </div>
                        
                        <div className="text-sm text-gray-500">
                          Rated on {new Date(rating.created_at).toLocaleDateString()}
                        </div>
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex items-center space-x-2">
                    <button
                      onClick={() => handleDeleteRating(rating.id)}
                      className="text-red-600 hover:text-red-900 p-2 rounded-lg hover:bg-red-50 transition-colors duration-200"
                      title="Delete rating"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Pagination */}
        {pagination.totalPages > 1 && (
          <div className="flex items-center justify-between mt-8">
            <div className="text-sm text-gray-700">
              Showing {((pagination.currentPage - 1) * 10) + 1} to{' '}
              {Math.min(pagination.currentPage * 10, pagination.totalRatings)} of{' '}
              {pagination.totalRatings} ratings
            </div>
            
            <div className="flex items-center space-x-2">
              <button
                onClick={() => setCurrentPage(currentPage - 1)}
                disabled={!pagination.hasPrev}
                className="btn-secondary disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <ChevronLeft className="h-4 w-4" />
                Previous
              </button>
              
              <span className="px-3 py-2 text-sm text-gray-700">
                Page {pagination.currentPage} of {pagination.totalPages}
              </span>
              
              <button
                onClick={() => setCurrentPage(currentPage + 1)}
                disabled={!pagination.hasNext}
                className="btn-secondary disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Next
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default MyRatings;
