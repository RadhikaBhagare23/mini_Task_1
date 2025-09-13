# Deployment Guide

This guide will help you deploy the Store Rating System to production.

## 🚀 Quick Start

### 1. Prerequisites
- Node.js 16+ installed
- PostgreSQL 12+ installed
- Git installed

### 2. Installation
```bash
# Clone the repository
git clone <repository-url>
cd store-rating-system

# Run setup script
npm run setup

# Set up database
npm run setup-db
```

### 3. Configuration
Update `server/.env` with your production settings:
```env
NODE_ENV=production
DB_HOST=your_production_db_host
DB_PORT=5432
DB_NAME=store_rating_system
DB_USER=your_db_user
DB_PASSWORD=your_secure_password
JWT_SECRET=your_very_secure_jwt_secret_key
CLIENT_URL=https://your-frontend-domain.com
```

### 4. Start Application
```bash
# Development
npm run dev

# Production
npm run build
cd server && npm start
```

## 🐳 Docker Deployment

### Dockerfile
```dockerfile
# Multi-stage build
FROM node:18-alpine AS builder

WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production

COPY client/ ./client/
WORKDIR /app/client
RUN npm ci && npm run build

FROM node:18-alpine AS server
WORKDIR /app

COPY server/package*.json ./
RUN npm ci --only=production

COPY server/ ./
COPY --from=builder /app/client/build ./public

EXPOSE 5000
CMD ["npm", "start"]
```

### Docker Compose
```yaml
version: '3.8'
services:
  app:
    build: .
    ports:
      - "5000:5000"
    environment:
      - NODE_ENV=production
      - DB_HOST=postgres
      - DB_NAME=store_rating_system
      - DB_USER=postgres
      - DB_PASSWORD=your_password
      - JWT_SECRET=your_jwt_secret
    depends_on:
      - postgres

  postgres:
    image: postgres:15-alpine
    environment:
      - POSTGRES_DB=store_rating_system
      - POSTGRES_USER=postgres
      - POSTGRES_PASSWORD=your_password
    volumes:
      - postgres_data:/var/lib/postgresql/data
    ports:
      - "5432:5432"

volumes:
  postgres_data:
```

## ☁️ Cloud Deployment

### Heroku
1. Create Heroku app
2. Add PostgreSQL addon
3. Set environment variables
4. Deploy with Git

```bash
heroku create your-app-name
heroku addons:create heroku-postgresql:hobby-dev
heroku config:set JWT_SECRET=your_secret
heroku config:set NODE_ENV=production
git push heroku main
```

### AWS EC2
1. Launch EC2 instance
2. Install Node.js and PostgreSQL
3. Clone repository
4. Set up environment
5. Use PM2 for process management

```bash
# Install PM2
npm install -g pm2

# Start application
pm2 start server/index.js --name "store-rating-api"
pm2 startup
pm2 save
```

### DigitalOcean App Platform
1. Connect GitHub repository
2. Configure build settings
3. Set environment variables
4. Deploy

## 🔒 Security Checklist

- [ ] Change default JWT secret
- [ ] Use strong database passwords
- [ ] Enable HTTPS
- [ ] Set up firewall rules
- [ ] Regular security updates
- [ ] Database backups
- [ ] Environment variable security

## 📊 Monitoring

### Health Check Endpoint
```bash
curl https://your-api-domain.com/api/health
```

### Logs
```bash
# PM2 logs
pm2 logs store-rating-api

# Docker logs
docker logs container-name
```

## 🔄 Updates

### Zero-downtime deployment
```bash
# Build new version
npm run build

# Restart with PM2
pm2 reload store-rating-api

# Or with Docker
docker-compose up -d --build
```

## 📈 Performance Optimization

- Enable gzip compression
- Use CDN for static assets
- Database connection pooling
- Redis for session storage
- Load balancing for high traffic

## 🆘 Troubleshooting

### Common Issues

1. **Database Connection Failed**
   - Check database credentials
   - Verify network connectivity
   - Ensure database is running

2. **JWT Token Issues**
   - Verify JWT_SECRET is set
   - Check token expiration
   - Validate token format

3. **CORS Errors**
   - Update CLIENT_URL in .env
   - Check frontend domain
   - Verify CORS configuration

### Debug Mode
```bash
NODE_ENV=development npm run dev
```

## 📞 Support

For deployment issues:
1. Check logs for error messages
2. Verify environment variables
3. Test database connectivity
4. Review security settings

---

**Note**: Always test deployments in a staging environment before production deployment.
