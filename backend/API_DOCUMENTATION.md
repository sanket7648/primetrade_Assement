# Prinetrade API Documentation

## 📚 Overview

This is a complete REST API for task management with user authentication and role-based access control.

### Base URL
- **Development**: `http://localhost:5000/api/v1`
- **Production**: `https://api.prinetrade.com/api/v1`

---

## 🔐 Authentication

All task endpoints require authentication via **JWT Bearer Token**.

### How to Get a Token:
1. Register: `POST /auth/register`
2. Login: `POST /auth/login`
3. Use the returned token in the `Authorization` header:
   ```
   Authorization: Bearer <your_jwt_token>
   ```

---

## 👥 Role-Based Access Control

### User Roles:
- **`user`** (default): Can only see and manage their own tasks
- **`admin`**: Can see all users' tasks (higher privileges)

### Implementation Details:
```javascript
// In Task Controller - getTasks
const query = req.user.role === 'admin' ? {} : { userId: req.user.id };
// Admins see: {} (all tasks)
// Users see: { userId: req.user.id } (only their tasks)
```

### To Create an Admin:
Currently, users register as regular 'user' role. To manually create an admin:

**Method 1: Direct Database Update**
```sql
UPDATE Users SET role = 'admin' WHERE email = 'admin@example.com';
```

**Method 2: API Call (for testing)**
```bash
curl -X POST http://localhost:5000/api/v1/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Admin User",
    "email": "admin@example.com",
    "password": "Admin123",
    "role": "admin"
  }'
```

---

## 📖 Swagger API Documentation

### View Swagger UI:
Use **Postman** or **Swagger UI** to test the API.

### Postman Setup:
1. Download [swagger.json](./swagger.json)
2. Open Postman → Import → Select `swagger.json`
3. All endpoints will be imported with proper documentation

### Online Swagger Editor:
1. Go to https://editor.swagger.io/
2. Open File → Import URL
3. Paste: `http://localhost:5000/swagger.json` (after enabling CORS)

### Or use a local Swagger UI setup:

#### Option 1: Install Swagger UI Express in Backend
```bash
npm install swagger-ui-express
```

Update `server.js`:
```javascript
const swaggerUi = require('swagger-ui-express');
const swaggerDocument = require('./swagger.json');

app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerDocument));
```

Then visit: `http://localhost:5000/api-docs`

#### Option 2: Use Docker Swagger UI
```bash
docker run -p 8080:8080 -v $(pwd)/swagger.json:/openapi.json \
  -e SWAGGER_JSON=/openapi.json \
  swaggerapi/swagger-ui
```

Visit: `http://localhost:8080`

---

## 🔌 API Endpoints

### Authentication

#### Register User
```http
POST /auth/register
Content-Type: application/json

{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "SecurePass123"
}
```

**Response (201)**:
```json
{
  "success": true,
  "message": "User registered successfully"
}
```

#### Login User
```http
POST /auth/login
Content-Type: application/json

{
  "email": "john@example.com",
  "password": "SecurePass123"
}
```

**Response (200)**:
```json
{
  "success": true,
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": 1,
    "name": "John Doe",
    "email": "john@example.com",
    "role": "user"
  }
}
```

---

### Tasks

#### Get All Tasks
```http
GET /tasks
Authorization: Bearer <token>
```

**Response (200)**:
```json
{
  "success": true,
  "count": 2,
  "data": [
    {
      "id": 1,
      "title": "Complete documentation",
      "description": "Write API docs",
      "status": "pending",
      "userId": 1,
      "createdAt": "2024-01-15T10:30:00Z",
      "updatedAt": "2024-01-15T10:30:00Z"
    }
  ]
}
```

#### Create Task
```http
POST /tasks
Authorization: Bearer <token>
Content-Type: application/json

{
  "title": "New task",
  "description": "Task details",
  "status": "pending"
}
```

**Response (201)**:
```json
{
  "success": true,
  "data": {
    "id": 2,
    "title": "New task",
    "description": "Task details",
    "status": "pending",
    "userId": 1
  }
}
```

#### Update Task
```http
PUT /tasks/{id}
Authorization: Bearer <token>
Content-Type: application/json

{
  "status": "completed"
}
```

**Response (200)**:
```json
{
  "success": true,
  "data": {
    "id": 1,
    "status": "completed"
  }
}
```

#### Delete Task
```http
DELETE /tasks/{id}
Authorization: Bearer <token>
```

**Response (200)**:
```json
{
  "success": true,
  "message": "Task deleted successfully"
}
```

---

## 🧪 Testing Examples

### Using cURL:

**1. Register**
```bash
curl -X POST http://localhost:5000/api/v1/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"John","email":"john@test.com","password":"Pass123"}'
```

**2. Login**
```bash
curl -X POST http://localhost:5000/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"john@test.com","password":"Pass123"}'
```

**3. Get Tasks (replace TOKEN)**
```bash
curl -X GET http://localhost:5000/api/v1/tasks \
  -H "Authorization: Bearer TOKEN"
```

**4. Create Task**
```bash
curl -X POST http://localhost:5000/api/v1/tasks \
  -H "Authorization: Bearer TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"title":"My Task","description":"Task details"}'
```

### Using Postman:

1. Import `swagger.json` into Postman
2. Set variables:
   - `base_url`: `http://localhost:5000/api/v1`
   - `token`: (from login response)
3. Use `{{base_url}}` and `{{token}}` in requests

---

## ⚠️ Error Responses

### 400 Bad Request
```json
{
  "success": false,
  "message": "Email already in use"
}
```

### 401 Unauthorized
```json
{
  "success": false,
  "message": "Invalid credentials"
}
```

### 403 Forbidden
```json
{
  "success": false,
  "message": "Not authorized to update this task"
}
```

### 404 Not Found
```json
{
  "success": false,
  "message": "Task not found"
}
```

### 500 Server Error
```json
{
  "success": false,
  "message": "Server Error"
}
```

---

## 🔒 Security Notes

- Passwords are hashed with **bcryptjs** (10 salt rounds)
- JWTs expire after a period (configurable)
- Role-based access is enforced on the server
- Always use HTTPS in production
- Keep JWT tokens secure (don't expose in frontend code)

---

## 📝 Development Notes

### Database Schema:

**Users Table**:
```
id (PK) | name | email (UNIQUE) | password | role | createdAt | updatedAt
```

**Tasks Table**:
```
id (PK) | title | description | status | userId (FK) | createdAt | updatedAt
```

### Environment Variables:
Create a `.env` file in the backend directory:
```
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=prinetrade
JWT_SECRET=your_secret_key
PORT=5000
```

---

## 📦 Dependencies

- **express**: Web framework
- **sequelize**: ORM for MySQL
- **mysql2**: MySQL driver
- **jsonwebtoken**: JWT authentication
- **bcryptjs**: Password hashing
- **cors**: Cross-Origin Resource Sharing
- **dotenv**: Environment variables
- **express-validator**: Input validation

---

## 🚀 Next Steps

1. **Frontend Admin Panel**: Create a dashboard for admins to view all tasks
2. **Email Verification**: Add email confirmation on registration
3. **Password Reset**: Implement forgot password functionality
4. **Rate Limiting**: Add rate limiting to prevent abuse
5. **Logging**: Implement comprehensive API logging
6. **Tests**: Add unit and integration tests

---

**Last Updated**: June 2024
**API Version**: 1.0.0
