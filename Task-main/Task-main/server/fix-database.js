const { Pool } = require('pg');
require('dotenv').config();

const pool = new Pool({
  host: process.env.DB_HOST || 'localhost',
  port: process.env.DB_PORT || 5432,
  database: process.env.DB_NAME || 'store_rating_system',
  user: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD || 'password',
});

async function fixDatabase() {
  const client = await pool.connect();
  
  try {
    console.log('🔧 Fixing database...\n');
    
    // Check if admin user exists
    const adminCheck = await client.query(
      'SELECT id FROM users WHERE email = $1',
      ['admin@store-rating.com']
    );
    
    if (adminCheck.rows.length === 0) {
      console.log('📝 Inserting admin user...');
      
      // Insert admin user with hashed password (Admin123!)
      await client.query(`
        INSERT INTO users (name, email, password, address, role) 
        VALUES ($1, $2, $3, $4, $5)
      `, [
        'System Administrator',
        'admin@store-rating.com',
        '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', // Admin123!
        'System Administration Office, 123 Admin Street, Admin City, AC 12345',
        'admin'
      ]);
      
      console.log('✅ Admin user created!');
    } else {
      console.log('✅ Admin user already exists!');
    }
    
    // Check if other demo users exist
    const userCheck = await client.query(
      'SELECT COUNT(*) as count FROM users'
    );
    
    console.log(`📊 Total users in database: ${userCheck.rows[0].count}`);
    
    // Check if stores exist
    const storeCheck = await client.query(
      'SELECT COUNT(*) as count FROM stores'
    );
    
    console.log(`🏪 Total stores in database: ${storeCheck.rows[0].count}`);
    
    // If no stores, create sample stores
    if (parseInt(storeCheck.rows[0].count) === 0) {
      console.log('📝 Creating sample stores...');
      
      // Get admin user ID
      const adminUser = await client.query(
        'SELECT id FROM users WHERE email = $1',
        ['admin@store-rating.com']
      );
      
      if (adminUser.rows.length > 0) {
        await client.query(`
          INSERT INTO stores (name, email, address, owner_id) 
          VALUES 
            ($1, $2, $3, $4),
            ($5, $6, $7, $4)
        `, [
          'Tech Gadgets Store',
          'tech@store.com',
          '789 Technology Boulevard, Tech City, TC 11111',
          adminUser.rows[0].id,
          'Fashion Boutique',
          'fashion@store.com',
          '321 Style Street, Fashion District, FD 22222',
          adminUser.rows[0].id
        ]);
        
        console.log('✅ Sample stores created!');
      }
    }
    
    console.log('\n🎉 Database fix completed!');
    console.log('\n🔐 You can now login with:');
    console.log('   Admin: admin@store-rating.com / Admin123!');
    
  } catch (error) {
    console.error('❌ Database fix failed:', error.message);
  } finally {
    client.release();
    await pool.end();
  }
}

fixDatabase();
