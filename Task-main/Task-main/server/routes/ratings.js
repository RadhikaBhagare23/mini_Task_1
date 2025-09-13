const express = require('express');
const pool = require('../config/database');
const { authenticateToken, requireUser, requireStoreOwner } = require('../middleware/auth');
const { validateRating } = require('../middleware/validation');

const router = express.Router();

// Submit or update rating for a store
router.post('/:storeId', authenticateToken, requireUser, validateRating, async (req, res) => {
  try {
    const { storeId } = req.params;
    const { rating } = req.body;

    // Verify store exists
    const storeResult = await pool.query(
      'SELECT id FROM stores WHERE id = $1',
      [storeId]
    );

    if (storeResult.rows.length === 0) {
      return res.status(404).json({ message: 'Store not found' });
    }

    // Check if user already rated this store
    const existingRating = await pool.query(
      'SELECT id, rating FROM ratings WHERE user_id = $1 AND store_id = $2',
      [req.user.id, storeId]
    );

    if (existingRating.rows.length > 0) {
      // Update existing rating
      const result = await pool.query(
        'UPDATE ratings SET rating = $1, updated_at = CURRENT_TIMESTAMP WHERE user_id = $2 AND store_id = $3 RETURNING id, rating, created_at, updated_at',
        [rating, req.user.id, storeId]
      );

      res.json({
        message: 'Rating updated successfully',
        rating: result.rows[0]
      });
    } else {
      // Create new rating
      const result = await pool.query(
        'INSERT INTO ratings (user_id, store_id, rating) VALUES ($1, $2, $3) RETURNING id, rating, created_at, updated_at',
        [req.user.id, storeId, rating]
      );

      res.status(201).json({
        message: 'Rating submitted successfully',
        rating: result.rows[0]
      });
    }
  } catch (error) {
    console.error('Submit rating error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// Get user's rating for a specific store
router.get('/:storeId/my', authenticateToken, requireUser, async (req, res) => {
  try {
    const { storeId } = req.params;

    const result = await pool.query(
      'SELECT id, rating, created_at, updated_at FROM ratings WHERE user_id = $1 AND store_id = $2',
      [req.user.id, storeId]
    );

    if (result.rows.length === 0) {
      return res.json({ rating: null });
    }

    res.json({ rating: result.rows[0] });
  } catch (error) {
    console.error('Get my rating error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// Get all ratings for a store (Store Owner only)
router.get('/store/:storeId', authenticateToken, requireStoreOwner, async (req, res) => {
  try {
    const { storeId } = req.params;
    const { page = 1, limit = 10, sortBy = 'created_at', sortOrder = 'desc' } = req.query;
    const offset = (page - 1) * limit;

    // Verify store exists and user owns it
    const storeResult = await pool.query(
      'SELECT id FROM stores WHERE id = $1 AND owner_id = $2',
      [storeId, req.user.id]
    );

    if (storeResult.rows.length === 0) {
      return res.status(404).json({ message: 'Store not found or access denied' });
    }

    const query = `
      SELECT r.id, r.rating, r.created_at, r.updated_at,
             u.name as user_name, u.email as user_email
      FROM ratings r
      JOIN users u ON r.user_id = u.id
      WHERE r.store_id = $1
      ORDER BY ${sortBy} ${sortOrder.toUpperCase()}
      LIMIT $2 OFFSET $3
    `;

    const result = await pool.query(query, [storeId, limit, offset]);

    // Get total count
    const countResult = await pool.query(
      'SELECT COUNT(*) FROM ratings WHERE store_id = $1',
      [storeId]
    );
    const totalRatings = parseInt(countResult.rows[0].count);

    // Get average rating
    const avgResult = await pool.query(
      'SELECT COALESCE(AVG(rating), 0) as average_rating FROM ratings WHERE store_id = $1',
      [storeId]
    );

    res.json({
      ratings: result.rows,
      averageRating: parseFloat(avgResult.rows[0].average_rating),
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(totalRatings / limit),
        totalRatings,
        hasNext: page * limit < totalRatings,
        hasPrev: page > 1
      }
    });
  } catch (error) {
    console.error('Get store ratings error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// Get user's all ratings
router.get('/my/all', authenticateToken, requireUser, async (req, res) => {
  try {
    const { page = 1, limit = 10, sortBy = 'created_at', sortOrder = 'desc' } = req.query;
    const offset = (page - 1) * limit;

    const query = `
      SELECT r.id, r.rating, r.created_at, r.updated_at,
             s.name as store_name, s.address as store_address
      FROM ratings r
      JOIN stores s ON r.store_id = s.id
      WHERE r.user_id = $1
      ORDER BY ${sortBy} ${sortOrder.toUpperCase()}
      LIMIT $2 OFFSET $3
    `;

    const result = await pool.query(query, [req.user.id, limit, offset]);

    // Get total count
    const countResult = await pool.query(
      'SELECT COUNT(*) FROM ratings WHERE user_id = $1',
      [req.user.id]
    );
    const totalRatings = parseInt(countResult.rows[0].count);

    res.json({
      ratings: result.rows,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(totalRatings / limit),
        totalRatings,
        hasNext: page * limit < totalRatings,
        hasPrev: page > 1
      }
    });
  } catch (error) {
    console.error('Get my ratings error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// Delete rating (User can only delete their own ratings)
router.delete('/:ratingId', authenticateToken, requireUser, async (req, res) => {
  try {
    const { ratingId } = req.params;

    const result = await pool.query(
      'DELETE FROM ratings WHERE id = $1 AND user_id = $2 RETURNING id',
      [ratingId, req.user.id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Rating not found or access denied' });
    }

    res.json({ message: 'Rating deleted successfully' });
  } catch (error) {
    console.error('Delete rating error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

module.exports = router;
