const { Pool } = require('pg');
const bcrypt = require('bcryptjs');
require('dotenv').config();

const pool = new Pool({
  host: process.env.DB_HOST || 'localhost',
  port: process.env.DB_PORT || 5432,
  database: process.env.DB_NAME || 'store_rating_system',
  user: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD || 'password',
});

async function resetAdminPassword() {
  const client = await pool.connect();
  
  try {
    console.log('🔧 Resetting admin password...\n');
    
    // Hash the password "Admin123!"
    const password = 'Admin123!';
    const saltRounds = 10;
    const hashedPassword = await bcrypt.hash(password, saltRounds);
    
    console.log('🔐 New password hash:', hashedPassword);
    
    // Update admin user password
    const result = await client.query(
      'UPDATE users SET password = $1 WHERE email = $2 RETURNING id, name, email',
      [hashedPassword, 'admin@store-rating.com']
    );
    
    if (result.rows.length > 0) {
      console.log('✅ Admin password updated successfully!');
      console.log(`   User: ${result.rows[0].name} (${result.rows[0].email})`);
    } else {
      console.log('❌ Admin user not found!');
    }
    
    // Test the password
    console.log('\n🧪 Testing password...');
    const testResult = await client.query(
      'SELECT password FROM users WHERE email = $1',
      ['admin@store-rating.com']
    );
    
    if (testResult.rows.length > 0) {
      const isValid = await bcrypt.compare(password, testResult.rows[0].password);
      console.log(`   Password test: ${isValid ? '✅ VALID' : '❌ INVALID'}`);
    }
    
    console.log('\n🎉 Password reset completed!');
    console.log('🔐 You can now login with:');
    console.log('   Email: admin@store-rating.com');
    console.log('   Password: Admin123!');
    
  } catch (error) {
    console.error('❌ Password reset failed:', error.message);
  } finally {
    client.release();
    await pool.end();
  }
}

resetAdminPassword();
