const { Pool } = require('pg');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

const pool = new Pool({
  host: process.env.DB_HOST || 'localhost',
  port: process.env.DB_PORT || 5432,
  database: 'postgres', // Connect to default database first
  user: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD || 'password',
});

async function setupDatabase() {
  const client = await pool.connect();
  
  try {
    console.log('🚀 Setting up Store Rating System Database...\n');
    
    // Check if database exists
    const dbName = process.env.DB_NAME || 'store_rating_system';
    const result = await client.query(
      'SELECT 1 FROM pg_database WHERE datname = $1',
      [dbName]
    );
    
    if (result.rows.length === 0) {
      console.log(`📦 Creating database: ${dbName}`);
      await client.query(`CREATE DATABASE ${dbName}`);
      console.log('✅ Database created successfully!');
    } else {
      console.log('✅ Database already exists!');
    }
    
    // Close connection to default database
    client.release();
    
    // Connect to the new database
    const dbPool = new Pool({
      host: process.env.DB_HOST || 'localhost',
      port: process.env.DB_PORT || 5432,
      database: dbName,
      user: process.env.DB_USER || 'postgres',
      password: process.env.DB_PASSWORD || 'password',
    });
    
    const dbClient = await dbPool.connect();
    
    try {
      // Read and execute schema
      const schemaPath = path.join(__dirname, 'schema.sql');
      const schema = fs.readFileSync(schemaPath, 'utf8');
      
      console.log('📋 Executing database schema...');
      await dbClient.query(schema);
      console.log('✅ Database schema executed successfully!');
      
      // Verify tables were created
      const tablesResult = await dbClient.query(`
        SELECT table_name 
        FROM information_schema.tables 
        WHERE table_schema = 'public'
      `);
      
      console.log('\n📊 Created tables:');
      tablesResult.rows.forEach(row => {
        console.log(`   - ${row.table_name}`);
      });
      
      // Check sample data
      const usersCount = await dbClient.query('SELECT COUNT(*) FROM users');
      const storesCount = await dbClient.query('SELECT COUNT(*) FROM stores');
      const ratingsCount = await dbClient.query('SELECT COUNT(*) FROM ratings');
      
      console.log('\n📈 Sample data:');
      console.log(`   - Users: ${usersCount.rows[0].count}`);
      console.log(`   - Stores: ${storesCount.rows[0].count}`);
      console.log(`   - Ratings: ${ratingsCount.rows[0].count}`);
      
      console.log('\n🎉 Database setup completed successfully!');
      console.log('\n🔐 Demo accounts created:');
      console.log('   Admin: admin@store-rating.com / Admin123!');
      console.log('   Store Owner: john@storeowner.com / Admin123!');
      console.log('   User: jane@user.com / Admin123!');
      
    } finally {
      dbClient.release();
      await dbPool.end();
    }
    
  } catch (error) {
    console.error('❌ Database setup failed:', error.message);
    process.exit(1);
  } finally {
    await pool.end();
  }
}

// Run setup if this file is executed directly
if (require.main === module) {
  setupDatabase();
}

module.exports = setupDatabase;
