const express = require('express');
const pool = require('../config/database');
const { authenticateToken, requireAdmin, requireStoreOwner } = require('../middleware/auth');

const router = express.Router();

// Admin dashboard statistics
router.get('/admin', authenticateToken, requireAdmin, async (req, res) => {
  try {
    // Get total users count
    const usersCount = await pool.query('SELECT COUNT(*) as count FROM users');
    
    // Get total stores count
    const storesCount = await pool.query('SELECT COUNT(*) as count FROM stores');
    
    // Get total ratings count
    const ratingsCount = await pool.query('SELECT COUNT(*) as count FROM ratings');
    
    // Get users by role
    const usersByRole = await pool.query(`
      SELECT role, COUNT(*) as count 
      FROM users 
      GROUP BY role
    `);
    
    // Get recent users (last 7 days)
    const recentUsers = await pool.query(`
      SELECT COUNT(*) as count 
      FROM users 
      WHERE created_at >= CURRENT_DATE - INTERVAL '7 days'
    `);
    
    // Get recent ratings (last 7 days)
    const recentRatings = await pool.query(`
      SELECT COUNT(*) as count 
      FROM ratings 
      WHERE created_at >= CURRENT_DATE - INTERVAL '7 days'
    `);
    
    // Get top rated stores
    const topStores = await pool.query(`
      SELECT s.id, s.name, s.address, 
             COALESCE(AVG(r.rating), 0) as average_rating,
             COUNT(r.id) as total_ratings
      FROM stores s
      LEFT JOIN ratings r ON s.id = r.store_id
      GROUP BY s.id, s.name, s.address
      ORDER BY average_rating DESC, total_ratings DESC
      LIMIT 5
    `);

    res.json({
      statistics: {
        totalUsers: parseInt(usersCount.rows[0].count),
        totalStores: parseInt(storesCount.rows[0].count),
        totalRatings: parseInt(ratingsCount.rows[0].count),
        recentUsers: parseInt(recentUsers.rows[0].count),
        recentRatings: parseInt(recentRatings.rows[0].count)
      },
      usersByRole: usersByRole.rows,
      topStores: topStores.rows
    });
  } catch (error) {
    console.error('Admin dashboard error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// Store owner dashboard
router.get('/store-owner', authenticateToken, requireStoreOwner, async (req, res) => {
  try {
    // Get user's stores
    const storesResult = await pool.query(`
      SELECT s.id, s.name, s.address,
             COALESCE(AVG(r.rating), 0) as average_rating,
             COUNT(r.id) as total_ratings
      FROM stores s
      LEFT JOIN ratings r ON s.id = r.store_id
      WHERE s.owner_id = $1
      GROUP BY s.id, s.name, s.address
    `, [req.user.id]);

    // Get recent ratings for all user's stores
    const recentRatings = await pool.query(`
      SELECT r.id, r.rating, r.created_at,
             s.name as store_name,
             u.name as user_name
      FROM ratings r
      JOIN stores s ON r.store_id = s.id
      JOIN users u ON r.user_id = u.id
      WHERE s.owner_id = $1
      ORDER BY r.created_at DESC
      LIMIT 10
    `, [req.user.id]);

    // Get rating distribution for all user's stores
    const ratingDistribution = await pool.query(`
      SELECT r.rating, COUNT(*) as count
      FROM ratings r
      JOIN stores s ON r.store_id = s.id
      WHERE s.owner_id = $1
      GROUP BY r.rating
      ORDER BY r.rating
    `, [req.user.id]);

    // Calculate overall average rating
    const overallAverage = await pool.query(`
      SELECT COALESCE(AVG(r.rating), 0) as average_rating
      FROM ratings r
      JOIN stores s ON r.store_id = s.id
      WHERE s.owner_id = $1
    `, [req.user.id]);

    res.json({
      stores: storesResult.rows,
      recentRatings: recentRatings.rows,
      ratingDistribution: ratingDistribution.rows,
      overallAverageRating: parseFloat(overallAverage.rows[0].average_rating)
    });
  } catch (error) {
    console.error('Store owner dashboard error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// Get store owner's store statistics
router.get('/store-owner/:storeId', authenticateToken, requireStoreOwner, async (req, res) => {
  try {
    const { storeId } = req.params;

    // Verify store ownership
    const storeResult = await pool.query(
      'SELECT id, name FROM stores WHERE id = $1 AND owner_id = $2',
      [storeId, req.user.id]
    );

    if (storeResult.rows.length === 0) {
      return res.status(404).json({ message: 'Store not found or access denied' });
    }

    // Get store statistics
    const stats = await pool.query(`
      SELECT 
        COALESCE(AVG(rating), 0) as average_rating,
        COUNT(*) as total_ratings,
        MIN(rating) as min_rating,
        MAX(rating) as max_rating
      FROM ratings 
      WHERE store_id = $1
    `, [storeId]);

    // Get rating distribution
    const distribution = await pool.query(`
      SELECT rating, COUNT(*) as count
      FROM ratings
      WHERE store_id = $1
      GROUP BY rating
      ORDER BY rating
    `, [storeId]);

    // Get recent ratings with user details
    const recentRatings = await pool.query(`
      SELECT r.id, r.rating, r.created_at, r.updated_at,
             u.name as user_name, u.email as user_email
      FROM ratings r
      JOIN users u ON r.user_id = u.id
      WHERE r.store_id = $1
      ORDER BY r.created_at DESC
      LIMIT 20
    `, [storeId]);

    res.json({
      store: storeResult.rows[0],
      statistics: {
        averageRating: parseFloat(stats.rows[0].average_rating),
        totalRatings: parseInt(stats.rows[0].total_ratings),
        minRating: parseInt(stats.rows[0].min_rating) || 0,
        maxRating: parseInt(stats.rows[0].max_rating) || 0
      },
      ratingDistribution: distribution.rows,
      recentRatings: recentRatings.rows
    });
  } catch (error) {
    console.error('Store statistics error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

module.exports = router;
