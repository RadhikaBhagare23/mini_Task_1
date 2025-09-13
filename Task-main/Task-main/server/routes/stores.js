const express = require('express');
const pool = require('../config/database');
const { authenticateToken, requireAdmin, requireStoreOwner, requireUser } = require('../middleware/auth');
const { validateStore } = require('../middleware/validation');

const router = express.Router();

// Get all stores
router.get('/', authenticateToken, requireUser, async (req, res) => {
  try {
    const { page = 1, limit = 10, sortBy = 'name', sortOrder = 'asc', search } = req.query;
    const offset = (page - 1) * limit;

    let query = `
      SELECT s.id, s.name, s.email, s.address, s.created_at,
             COALESCE(AVG(r.rating), 0) as average_rating,
             COUNT(r.id) as total_ratings,
             ur.rating as user_rating
      FROM stores s
      LEFT JOIN ratings r ON s.id = r.store_id
      LEFT JOIN ratings ur ON s.id = ur.store_id AND ur.user_id = $1
    `;
    
    const queryParams = [req.user.id];
    let paramCount = 1;

    if (search) {
      query += ` WHERE (s.name ILIKE $${++paramCount} OR s.address ILIKE $${paramCount})`;
      queryParams.push(`%${search}%`);
    }

    query += ` GROUP BY s.id, s.name, s.email, s.address, s.created_at, ur.rating`;
    query += ` ORDER BY ${sortBy} ${sortOrder.toUpperCase()}`;
    query += ` LIMIT $${++paramCount} OFFSET $${++paramCount}`;
    
    queryParams.push(limit, offset);

    const result = await pool.query(query, queryParams);

    // Get total count for pagination
    let countQuery = 'SELECT COUNT(*) FROM stores s';
    const countParams = [];
    if (search) {
      countQuery += ' WHERE (s.name ILIKE $1 OR s.address ILIKE $1)';
      countParams.push(`%${search}%`);
    }

    const countResult = await pool.query(countQuery, countParams);
    const totalStores = parseInt(countResult.rows[0].count);

    res.json({
      stores: result.rows,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(totalStores / limit),
        totalStores,
        hasNext: page * limit < totalStores,
        hasPrev: page > 1
      }
    });
  } catch (error) {
    console.error('Get stores error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// Get store by ID
router.get('/:id', authenticateToken, requireUser, async (req, res) => {
  try {
    const { id } = req.params;

    const result = await pool.query(
      `SELECT s.id, s.name, s.email, s.address, s.created_at,
              COALESCE(AVG(r.rating), 0) as average_rating,
              COUNT(r.id) as total_ratings,
              ur.rating as user_rating
       FROM stores s
       LEFT JOIN ratings r ON s.id = r.store_id
       LEFT JOIN ratings ur ON s.id = ur.store_id AND ur.user_id = $1
       WHERE s.id = $2
       GROUP BY s.id, s.name, s.email, s.address, s.created_at, ur.rating`,
      [req.user.id, id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Store not found' });
    }

    res.json({ store: result.rows[0] });
  } catch (error) {
    console.error('Get store error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// Create new store (Admin only)
router.post('/', authenticateToken, requireAdmin, validateStore, async (req, res) => {
  try {
    const { name, email, address, owner_id } = req.body;

    // Check if store email already exists
    const existingStore = await pool.query(
      'SELECT id FROM stores WHERE email = $1',
      [email]
    );

    if (existingStore.rows.length > 0) {
      return res.status(400).json({ message: 'Store with this email already exists' });
    }

    // If owner_id is provided, verify the user exists and is a store owner
    if (owner_id) {
      const ownerResult = await pool.query(
        'SELECT id, role FROM users WHERE id = $1',
        [owner_id]
      );

      if (ownerResult.rows.length === 0) {
        return res.status(400).json({ message: 'Owner not found' });
      }

      if (ownerResult.rows[0].role !== 'store_owner') {
        return res.status(400).json({ message: 'User must be a store owner' });
      }
    }

    // Insert new store
    const result = await pool.query(
      'INSERT INTO stores (name, email, address, owner_id) VALUES ($1, $2, $3, $4) RETURNING id, name, email, address, owner_id, created_at',
      [name, email, address, owner_id]
    );

    res.status(201).json({
      message: 'Store created successfully',
      store: result.rows[0]
    });
  } catch (error) {
    console.error('Create store error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// Update store (Admin only)
router.put('/:id', authenticateToken, requireAdmin, validateStore, async (req, res) => {
  try {
    const { id } = req.params;
    const { name, email, address, owner_id } = req.body;

    // Check if store exists
    const existingStore = await pool.query(
      'SELECT id FROM stores WHERE id = $1',
      [id]
    );

    if (existingStore.rows.length === 0) {
      return res.status(404).json({ message: 'Store not found' });
    }

    // Check if email is already taken by another store
    if (email) {
      const emailCheck = await pool.query(
        'SELECT id FROM stores WHERE email = $1 AND id != $2',
        [email, id]
      );

      if (emailCheck.rows.length > 0) {
        return res.status(400).json({ message: 'Store with this email already exists' });
      }
    }

    // If owner_id is provided, verify the user exists and is a store owner
    if (owner_id) {
      const ownerResult = await pool.query(
        'SELECT id, role FROM users WHERE id = $1',
        [owner_id]
      );

      if (ownerResult.rows.length === 0) {
        return res.status(400).json({ message: 'Owner not found' });
      }

      if (ownerResult.rows[0].role !== 'store_owner') {
        return res.status(400).json({ message: 'User must be a store owner' });
      }
    }

    // Update store
    const updateFields = [];
    const values = [];
    let paramCount = 0;

    if (name) {
      updateFields.push(`name = $${++paramCount}`);
      values.push(name);
    }

    if (email) {
      updateFields.push(`email = $${++paramCount}`);
      values.push(email);
    }

    if (address) {
      updateFields.push(`address = $${++paramCount}`);
      values.push(address);
    }

    if (owner_id !== undefined) {
      updateFields.push(`owner_id = $${++paramCount}`);
      values.push(owner_id);
    }

    if (updateFields.length === 0) {
      return res.status(400).json({ message: 'No fields to update' });
    }

    values.push(id);

    const query = `
      UPDATE stores 
      SET ${updateFields.join(', ')} 
      WHERE id = $${++paramCount}
      RETURNING id, name, email, address, owner_id, created_at
    `;

    const result = await pool.query(query, values);

    res.json({
      message: 'Store updated successfully',
      store: result.rows[0]
    });
  } catch (error) {
    console.error('Update store error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// Delete store (Admin only)
router.delete('/:id', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { id } = req.params;

    const result = await pool.query('DELETE FROM stores WHERE id = $1 RETURNING id', [id]);

    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Store not found' });
    }

    res.json({ message: 'Store deleted successfully' });
  } catch (error) {
    console.error('Delete store error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// Get stores owned by current user (Store Owner only)
router.get('/my/stores', authenticateToken, requireStoreOwner, async (req, res) => {
  try {
    const { page = 1, limit = 10, sortBy = 'name', sortOrder = 'asc' } = req.query;
    const offset = (page - 1) * limit;

    const query = `
      SELECT s.id, s.name, s.email, s.address, s.created_at,
             COALESCE(AVG(r.rating), 0) as average_rating,
             COUNT(r.id) as total_ratings
      FROM stores s
      LEFT JOIN ratings r ON s.id = r.store_id
      WHERE s.owner_id = $1
      GROUP BY s.id, s.name, s.email, s.address, s.created_at
      ORDER BY ${sortBy} ${sortOrder.toUpperCase()}
      LIMIT $2 OFFSET $3
    `;

    const result = await pool.query(query, [req.user.id, limit, offset]);

    // Get total count
    const countResult = await pool.query(
      'SELECT COUNT(*) FROM stores WHERE owner_id = $1',
      [req.user.id]
    );
    const totalStores = parseInt(countResult.rows[0].count);

    res.json({
      stores: result.rows,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(totalStores / limit),
        totalStores,
        hasNext: page * limit < totalStores,
        hasPrev: page > 1
      }
    });
  } catch (error) {
    console.error('Get my stores error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

module.exports = router;
