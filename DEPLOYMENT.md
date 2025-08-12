# EcoTravel Connect Deployment Guide

This guide covers deploying EcoTravel Connect to various platforms and environments.

## 🚀 Production Deployment

### Prerequisites
- Node.js 16+ runtime environment
- MongoDB Atlas account or MongoDB server
- Domain name and SSL certificate
- Environment variables configured

### Environment Setup

#### Backend Environment Variables
```env
NODE_ENV=production
PORT=5000
MONGODB_URI=mongodb+srv://username:password@cluster0.gnc7kas.mongodb.net/ecotravel_production?retryWrites=true&w=majority&appName=Cluster0
JWT_SECRET=your_very_secure_jwt_secret_key_here
JWT_EXPIRES_IN=7d
FRONTEND_URL=https://your-domain.com
EMAIL_HOST=smtp.your-provider.com
EMAIL_PORT=587
EMAIL_USER=your_email@domain.com
EMAIL_PASSWORD=your_email_password
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100
```

#### Frontend Environment Variables
```env
VITE_API_URL=https://api.your-domain.com
```

---

## 🌐 Platform-Specific Deployments

### Heroku Deployment

#### Backend (Heroku)
1. **Create Heroku App**
   ```bash
   heroku create ecotravel-api
   ```

2. **Configure Environment Variables**
   ```bash
   heroku config:set NODE_ENV=production
   heroku config:set MONGODB_URI=your_mongodb_connection_string
   heroku config:set JWT_SECRET=your_jwt_secret
   heroku config:set FRONTEND_URL=https://your-frontend-domain.com
   ```

3. **Deploy**
   ```bash
   cd ecotravel-backend
   git init
   git add .
   git commit -m "Initial commit"
   heroku git:remote -a ecotravel-api
   git push heroku main
   ```

4. **Seed Database**
   ```bash
   heroku run npm run seed
   ```

#### Frontend (Netlify/Vercel)
1. **Build Configuration**
   ```json
   {
     "build": {
       "command": "npm run build",
       "publish": "dist"
     },
     "redirects": [
       {
         "from": "/*",
         "to": "/index.html",
         "status": 200
       }
     ]
   }
   ```

2. **Environment Variables**
   - Set `VITE_API_URL` to your backend URL

### DigitalOcean App Platform

#### Backend
1. **Create App Spec**
   ```yaml
   name: ecotravel-backend
   services:
   - name: api
     source_dir: /ecotravel-backend
     github:
       repo: your-username/ecotravel-connect
       branch: main
     run_command: npm start
     environment_slug: node-js
     instance_count: 1
     instance_size_slug: basic-xxs
     envs:
     - key: NODE_ENV
       value: production
     - key: JWT_SECRET
       value: your_jwt_secret
       type: SECRET
   databases:
   - name: ecotravel-db
     engine: PG
     version: "13"
   ```

#### Frontend
1. **Static Site Configuration**
   ```yaml
   name: ecotravel-frontend
   static_sites:
   - name: web
     source_dir: /ecotravel-frontend
     github:
       repo: your-username/ecotravel-connect
       branch: main
     build_command: npm run build
     output_dir: /dist
     envs:
     - key: VITE_API_URL
       value: https://your-api-domain.com
   ```

### AWS Deployment

#### Backend (Elastic Beanstalk)
1. **Install EB CLI**
   ```bash
   pip install awsebcli
   ```

2. **Initialize and Deploy**
   ```bash
   cd ecotravel-backend
   eb init
   eb create ecotravel-api-prod
   eb deploy
   ```

3. **Configure RDS Database**
   - Create PostgreSQL RDS instance
   - Configure security groups
   - Update environment variables

#### Frontend (S3 + CloudFront)
1. **Build and Upload**
   ```bash
   cd ecotravel-frontend
   npm run build
   aws s3 sync dist/ s3://your-bucket-name
   ```

2. **CloudFront Configuration**
   - Create distribution
   - Set custom error pages for SPA routing
   - Configure SSL certificate

---

## 🐳 Docker Deployment

### Docker Compose Setup
```yaml
version: '3.8'

services:
  postgres:
    image: postgres:13
    environment:
      POSTGRES_DB: ecotravel_db
      POSTGRES_USER: ecotravel
      POSTGRES_PASSWORD: password
    volumes:
      - postgres_data:/var/lib/postgresql/data
    ports:
      - "5432:5432"

  backend:
    build: ./ecotravel-backend
    ports:
      - "5000:5000"
    environment:
      NODE_ENV: production
      DB_HOST: postgres
      DB_NAME: ecotravel_db
      DB_USER: ecotravel
      DB_PASSWORD: password
      JWT_SECRET: your_jwt_secret
    depends_on:
      - postgres
    volumes:
      - ./ecotravel-backend:/app
    command: npm start

  frontend:
    build: ./ecotravel-frontend
    ports:
      - "3000:3000"
    environment:
      VITE_API_URL: http://localhost:5000
    volumes:
      - ./ecotravel-frontend:/app
    command: npm run preview

volumes:
  postgres_data:
```

### Backend Dockerfile
```dockerfile
FROM node:16-alpine

WORKDIR /app

COPY package*.json ./
RUN npm ci --only=production

COPY . .

EXPOSE 5000

CMD ["npm", "start"]
```

### Frontend Dockerfile
```dockerfile
FROM node:16-alpine as build

WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY . .
RUN npm run build

FROM nginx:alpine
COPY --from=build /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/nginx.conf

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
```

---

## 🔧 Production Optimizations

### Backend Optimizations
1. **Enable Compression**
   ```javascript
   app.use(compression())
   ```

2. **Security Headers**
   ```javascript
   app.use(helmet({
     contentSecurityPolicy: {
       directives: {
         defaultSrc: ["'self'"],
         styleSrc: ["'self'", "'unsafe-inline'"],
         scriptSrc: ["'self'"],
         imgSrc: ["'self'", "data:", "https:"],
       },
     },
   }))
   ```

3. **Rate Limiting**
   ```javascript
   const limiter = rateLimit({
     windowMs: 15 * 60 * 1000, // 15 minutes
     max: 100 // limit each IP to 100 requests per windowMs
   })
   ```

### Frontend Optimizations
1. **Build Optimization**
   ```javascript
   // vite.config.js
   export default defineConfig({
     build: {
       rollupOptions: {
         output: {
           manualChunks: {
             vendor: ['react', 'react-dom'],
             animations: ['framer-motion'],
             ui: ['lucide-react']
           }
         }
       }
     }
   })
   ```

2. **Image Optimization**
   - Use WebP format when possible
   - Implement lazy loading
   - Optimize image sizes

### Database Optimizations
1. **Indexes**
   ```sql
   CREATE INDEX idx_rides_location ON rides(location);
   CREATE INDEX idx_rides_type ON rides(type);
   CREATE INDEX idx_reviews_ride_id ON reviews(ride_id);
   ```

2. **Connection Pooling**
   ```javascript
   // knexfile.js
   pool: {
     min: 2,
     max: 10,
     acquireTimeoutMillis: 60000,
     idleTimeoutMillis: 600000
   }
   ```

---

## 📊 Monitoring and Logging

### Application Monitoring
1. **Health Checks**
   ```javascript
   app.get('/health', (req, res) => {
     res.json({
       status: 'OK',
       timestamp: new Date().toISOString(),
       uptime: process.uptime()
     })
   })
   ```

2. **Error Tracking**
   - Integrate Sentry or similar service
   - Log errors with context
   - Monitor API response times

### Database Monitoring
1. **Connection Monitoring**
   ```javascript
   db.on('query', (query) => {
     console.log('Query:', query.sql)
   })
   ```

2. **Performance Metrics**
   - Monitor slow queries
   - Track connection pool usage
   - Set up alerts for high CPU/memory usage

---

## 🔒 Security Considerations

### Backend Security
1. **Environment Variables**
   - Never commit secrets to version control
   - Use strong, unique JWT secrets
   - Rotate secrets regularly

2. **Database Security**
   - Use SSL connections
   - Implement proper user permissions
   - Regular security updates

3. **API Security**
   - Input validation and sanitization
   - Rate limiting
   - CORS configuration
   - SQL injection prevention

### Frontend Security
1. **Content Security Policy**
   ```html
   <meta http-equiv="Content-Security-Policy" 
         content="default-src 'self'; script-src 'self'">
   ```

2. **Secure Headers**
   - X-Frame-Options
   - X-Content-Type-Options
   - Referrer-Policy

---

## 🚨 Troubleshooting

### Common Issues
1. **Database Connection Errors**
   - Check connection string
   - Verify database is running
   - Check firewall settings

2. **CORS Issues**
   - Verify FRONTEND_URL environment variable
   - Check CORS configuration
   - Ensure proper headers

3. **Build Failures**
   - Check Node.js version compatibility
   - Verify all dependencies are installed
   - Check for environment-specific issues

### Debugging Tips
1. **Enable Debug Logging**
   ```bash
   DEBUG=* npm start
   ```

2. **Check Application Logs**
   ```bash
   heroku logs --tail
   # or
   docker logs container_name
   ```

3. **Database Debugging**
   ```bash
   # Check database connection
   psql -h host -U user -d database
   ```

---

## 📈 Scaling Considerations

### Horizontal Scaling
1. **Load Balancing**
   - Use nginx or cloud load balancer
   - Session management with Redis
   - Database read replicas

2. **Microservices**
   - Split into smaller services
   - API Gateway implementation
   - Service discovery

### Vertical Scaling
1. **Resource Optimization**
   - Monitor CPU and memory usage
   - Optimize database queries
   - Implement caching strategies

2. **Performance Monitoring**
   - Application Performance Monitoring (APM)
   - Database performance metrics
   - User experience monitoring

---

For additional support, refer to the main README.md or contact the development team.
