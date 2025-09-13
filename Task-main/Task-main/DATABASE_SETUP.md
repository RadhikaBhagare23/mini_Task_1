# Database Setup Guide

The application requires PostgreSQL to be running. Here's how to set it up:

## 🐘 PostgreSQL Installation

### Windows
1. Download PostgreSQL from: https://www.postgresql.org/download/windows/
2. Run the installer and follow the setup wizard
3. Remember the password you set for the `postgres` user
4. PostgreSQL will start automatically as a Windows service

### macOS
```bash
# Using Homebrew
brew install postgresql
brew services start postgresql
```

### Linux (Ubuntu/Debian)
```bash
sudo apt update
sudo apt install postgresql postgresql-contrib
sudo systemctl start postgresql
sudo systemctl enable postgresql
```

## 🚀 Quick Setup

### Option 1: Using the Setup Script
```bash
# Make sure PostgreSQL is running, then:
npm run setup-db
```

### Option 2: Manual Setup
1. **Start PostgreSQL service**
2. **Create database:**
   ```sql
   -- Connect to PostgreSQL as superuser
   psql -U postgres
   
   -- Create database
   CREATE DATABASE store_rating_system;
   
   -- Exit psql
   \q
   ```

3. **Run the schema:**
   ```bash
   psql -U postgres -d store_rating_system -f server/database/schema.sql
   ```

### Option 3: Using pgAdmin (GUI)
1. Open pgAdmin
2. Right-click "Databases" → "Create" → "Database"
3. Name: `store_rating_system`
4. Right-click the new database → "Query Tool"
5. Copy and paste the contents of `server/database/schema.sql`
6. Execute the query

## 🔧 Configuration

Update `server/.env` with your PostgreSQL credentials:

```env
DB_HOST=localhost
DB_PORT=5432
DB_NAME=store_rating_system
DB_USER=postgres
DB_PASSWORD=your_postgres_password
```

## ✅ Verify Setup

After setup, you should have:
- Database: `store_rating_system`
- Tables: `users`, `stores`, `ratings`
- Sample data: 3 users, 2 stores, 2 ratings

## 🔐 Default Accounts

The setup creates these demo accounts:
- **Admin**: admin@store-rating.com / Admin123!
- **Store Owner**: john@storeowner.com / Admin123!
- **User**: jane@user.com / Admin123!

## 🆘 Troubleshooting

### Connection Refused Error
- Make sure PostgreSQL service is running
- Check if port 5432 is available
- Verify credentials in `.env` file

### Permission Denied
- Make sure the user has access to the database
- Check if the database exists

### Port Already in Use
- Change the port in `.env` file
- Or stop the conflicting service

## 🚀 Start the Application

Once PostgreSQL is set up:
```bash
npm run dev
```

The application will be available at:
- Frontend: http://localhost:3000
- Backend: http://localhost:5000
