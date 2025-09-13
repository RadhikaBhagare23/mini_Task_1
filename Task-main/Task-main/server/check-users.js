const { Pool } = require('pg');
require('dotenv').config();

const pool = new Pool({
  host: process.env.DB_HOST || 'localhost',
  port: process.env.DB_PORT || 5432,
  database: process.env.DB_NAME || 'store_rating_system',
  user: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD || 'password',
});

async function checkUsers() {
  const client = await pool.connect();
  
  try {
    console.log('🔍 Checking users in database...\n');
    
    // Get all users
    const result = await client.query('SELECT id, name, email, role FROM users ORDER BY id');
    
    console.log('📋 Users in database:');
    result.rows.forEach(user => {
      console.log(`   ${user.id}. ${user.name} (${user.email}) - ${user.role}`);
    });
    
    // Check if admin exists
    const adminCheck = await client.query(
      'SELECT id, name, email, password FROM users WHERE email = $1',
      ['admin@store-rating.com']
    );
    
    if (adminCheck.rows.length > 0) {
      console.log('\n✅ Admin user exists!');
      console.log(`   ID: ${adminCheck.rows[0].id}`);
      console.log(`   Name: ${adminCheck.rows[0].name}`);
      console.log(`   Email: ${adminCheck.rows[0].email}`);
      console.log(`   Password hash: ${adminCheck.rows[0].password.substring(0, 20)}...`);
    } else {
      console.log('\n❌ Admin user does not exist!');
    }
    
  } catch (error) {
    console.error('❌ Error checking users:', error.message);
  } finally {
    client.release();
    await pool.end();
  }
}

checkUsers();
