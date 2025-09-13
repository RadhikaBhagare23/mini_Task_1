# Store Rating System

A comprehensive full-stack web application that allows users to submit ratings for stores registered on the platform. Built with Express.js backend and React.js frontend, featuring role-based access control and PostgreSQL database.

## 🚀 Features

### User Roles
- **System Administrator**: Full system access with user and store management
- **Normal User**: Can browse stores, submit ratings, and manage their profile
- **Store Owner**: Can view ratings for their stores and manage store information

### Core Functionalities

#### System Administrator
- ✅ Add new stores, normal users, and admin users
- ✅ Dashboard with comprehensive statistics (total users, stores, ratings)
- ✅ User management with filtering and sorting capabilities
- ✅ Store management with detailed information
- ✅ View all user details including ratings for store owners

#### Normal User
- ✅ User registration and login system
- ✅ Browse and search stores by name and address
- ✅ Submit ratings (1-5 stars) for individual stores
- ✅ Modify previously submitted ratings
- ✅ View personal rating history
- ✅ Profile management and password updates

#### Store Owner
- ✅ View ratings submitted for their stores
- ✅ Dashboard with store statistics and average ratings
- ✅ Access to detailed rating analytics

### Technical Features
- ✅ JWT-based authentication system
- ✅ Role-based access control
- ✅ Comprehensive form validation
- ✅ Responsive design with Tailwind CSS
- ✅ Real-time rating updates
- ✅ Pagination and sorting for all listings
- ✅ Search functionality across stores and users

## 🛠️ Tech Stack

### Backend
- **Framework**: Express.js
- **Database**: PostgreSQL
- **Authentication**: JWT (JSON Web Tokens)
- **Security**: bcryptjs for password hashing, helmet for security headers
- **Validation**: express-validator for input validation
- **Rate Limiting**: express-rate-limit for API protection

### Frontend
- **Framework**: React.js 18
- **Routing**: React Router DOM
- **Styling**: Tailwind CSS
- **HTTP Client**: Axios
- **Forms**: React Hook Form
- **Notifications**: React Hot Toast
- **Icons**: Lucide React

## 📋 Prerequisites

Before running this application, make sure you have the following installed:

- Node.js (v16 or higher)
- PostgreSQL (v12 or higher)
- npm or yarn package manager

## 🚀 Installation & Setup

### 1. Clone the Repository
```bash
git clone <repository-url>
cd store-rating-system
```

### 2. Install Dependencies
```bash
# Install root dependencies
npm install

# Install all dependencies (backend + frontend)
npm run install-all
```

### 3. Database Setup

#### Create PostgreSQL Database
```sql
CREATE DATABASE store_rating_system;
```

#### Run Database Schema
```bash
# Connect to your PostgreSQL database and run the schema
psql -U your_username -d store_rating_system -f server/database/schema.sql
```

### 4. Environment Configuration

Create a `.env` file in the `server` directory:

```bash
# Copy the example file
cp server/env.example server/.env
```

Update the `.env` file with your database credentials:

```env
# Database Configuration
DB_HOST=localhost
DB_PORT=5432
DB_NAME=store_rating_system
DB_USER=your_db_user
DB_PASSWORD=your_db_password

# JWT Configuration
JWT_SECRET=your_super_secret_jwt_key_here_make_it_long_and_secure
JWT_EXPIRES_IN=24h

# Server Configuration
PORT=5000
NODE_ENV=development

# CORS Configuration
CLIENT_URL=http://localhost:3000
```

### 5. Run the Application

#### Development Mode (Both Backend and Frontend)
```bash
npm run dev
```

#### Run Backend Only
```bash
npm run server
```

#### Run Frontend Only
```bash
npm run client
```

The application will be available at:
- Frontend: http://localhost:3000
- Backend API: http://localhost:5000

## 🔐 Default Accounts

The system comes with pre-configured demo accounts:

### Admin Account
- **Email**: admin@store-rating.com
- **Password**: Admin123!
- **Role**: System Administrator

### Store Owner Account
- **Email**: john@storeowner.com
- **Password**: Admin123!
- **Role**: Store Owner

### Regular User Account
- **Email**: jane@user.com
- **Password**: Admin123!
- **Role**: Normal User

## 📊 Database Schema

### Users Table
- `id` (Primary Key)
- `name` (20-60 characters)
- `email` (Unique)
- `password` (Hashed)
- `address` (Max 400 characters)
- `role` (admin, user, store_owner)
- `created_at`, `updated_at`

### Stores Table
- `id` (Primary Key)
- `name`
- `email` (Unique)
- `address`
- `owner_id` (Foreign Key to Users)
- `created_at`, `updated_at`

### Ratings Table
- `id` (Primary Key)
- `user_id` (Foreign Key to Users)
- `store_id` (Foreign Key to Stores)
- `rating` (1-5 integer)
- `created_at`, `updated_at`
- Unique constraint on (user_id, store_id)

## 🔒 Security Features

- Password hashing with bcryptjs
- JWT token-based authentication
- Role-based access control
- Input validation and sanitization
- Rate limiting on API endpoints
- CORS configuration
- Security headers with Helmet

## 📱 API Endpoints

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `GET /api/auth/profile` - Get user profile
- `GET /api/auth/verify` - Verify JWT token

### Users (Admin Only)
- `GET /api/users` - Get all users with pagination
- `GET /api/users/:id` - Get user by ID
- `POST /api/users` - Create new user
- `PUT /api/users/profile` - Update user profile
- `PUT /api/users/password` - Update password
- `DELETE /api/users/:id` - Delete user

### Stores
- `GET /api/stores` - Get all stores
- `GET /api/stores/:id` - Get store by ID
- `POST /api/stores` - Create store (Admin only)
- `PUT /api/stores/:id` - Update store (Admin only)
- `DELETE /api/stores/:id` - Delete store (Admin only)
- `GET /api/stores/my/stores` - Get user's stores (Store Owner only)

### Ratings
- `POST /api/ratings/:storeId` - Submit/update rating
- `GET /api/ratings/:storeId/my` - Get user's rating for store
- `GET /api/ratings/store/:storeId` - Get all ratings for store (Store Owner only)
- `GET /api/ratings/my/all` - Get user's all ratings
- `DELETE /api/ratings/:ratingId` - Delete rating

### Dashboard
- `GET /api/dashboard/admin` - Admin dashboard statistics
- `GET /api/dashboard/store-owner` - Store owner dashboard
- `GET /api/dashboard/store-owner/:storeId` - Store-specific statistics

## 🎨 Frontend Components

### Pages
- **Login/Register**: Authentication pages with form validation
- **Dashboard**: Role-based dashboard with statistics
- **Stores**: Store browsing with search and rating functionality
- **Profile**: User profile management
- **Admin Dashboard**: User and store management
- **Store Owner Dashboard**: Store analytics and ratings
- **My Ratings**: Personal rating history

### Key Components
- **Navbar**: Responsive navigation with role-based menu items
- **ProtectedRoute**: Route protection based on authentication
- **RoleRoute**: Route protection based on user roles
- **LoadingSpinner**: Reusable loading component
- **Form Validation**: Comprehensive client-side validation

## 🧪 Form Validation Rules

### User Registration/Profile
- **Name**: 20-60 characters required
- **Email**: Valid email format required
- **Password**: 8-16 characters, must include uppercase letter and special character
- **Address**: Maximum 400 characters

### Store Information
- **Name**: Required, maximum 100 characters
- **Email**: Valid email format, must be unique
- **Address**: Maximum 400 characters

### Ratings
- **Rating**: Integer between 1-5 required

## 🚀 Deployment

### Production Build
```bash
# Build the frontend
npm run build

# Start production server
cd server
npm start
```

### Environment Variables for Production
Make sure to set the following environment variables:
- `NODE_ENV=production`
- `JWT_SECRET` (strong, unique secret)
- Database connection details
- `CLIENT_URL` (your production frontend URL)

## 📝 Development Notes

### Project Structure
```
store-rating-system/
├── client/                 # React frontend
│   ├── public/
│   ├── src/
│   │   ├── components/     # Reusable components
│   │   ├── contexts/       # React contexts
│   │   ├── pages/          # Page components
│   │   └── ...
│   └── package.json
├── server/                 # Express backend
│   ├── config/            # Database configuration
│   ├── middleware/        # Custom middleware
│   ├── routes/            # API routes
│   ├── database/          # Database schema
│   └── package.json
└── package.json           # Root package.json
```

### Key Features Implemented
- ✅ Complete CRUD operations for all entities
- ✅ Role-based access control
- ✅ Comprehensive form validation
- ✅ Responsive design
- ✅ Search and filtering
- ✅ Pagination
- ✅ Real-time updates
- ✅ Security best practices

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License.

## 🆘 Support

If you encounter any issues or have questions, please create an issue in the repository or contact the development team.

---

**Note**: This is a comprehensive full-stack application built for an internship coding challenge. It demonstrates modern web development practices, security considerations, and user experience design.
