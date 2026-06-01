# 🚀 API Documentation & Testing Setup Guide

## 📂 Files Created

1. **swagger.json** - OpenAPI 3.0 specification for your API
2. **API_DOCUMENTATION.md** - Complete API documentation with examples
3. **Postman_Collection.json** - Ready-to-import Postman collection
4. **TESTING_GUIDE.md** - This file (setup instructions)

---

## 🎯 Quick Setup

### Option 1: Use Postman (Easiest!)

**Steps:**
1. Download and install [Postman](https://www.postman.com/downloads/)
2. Open Postman
3. Click **File → Import**
4. Select `Postman_Collection.json` from this folder
5. All endpoints will be imported with proper setup!

**Features:**
- ✅ All endpoints pre-configured
- ✅ Automatic token saving after login
- ✅ Environment variables (base_url, token, taskId)
- ✅ Built-in test assertions

**How to Test:**
1. Click on **"Login User"** → Send
2. JWT token is automatically saved
3. Click on any other endpoint → Send (token is auto-included)

---

### Option 2: View API Docs Online

**Using Swagger Editor:**
1. Go to https://editor.swagger.io/
2. Click **File → Import URL**
3. Paste: `file:///D:/prinetrade/backend/swagger.json` (or your path)
4. Browse and test all endpoints

---

### Option 3: Host Swagger UI Locally

**Install Swagger UI Express:**

```bash
cd D:\prinetrade\backend
npm install swagger-ui-express
```

**Update `server.js`:**

Add these lines after `app.use(cors())`:

```javascript
const swaggerUi = require('swagger-ui-express');
const swaggerDocument = require('./swagger.json');

// Serve Swagger UI at /api-docs
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerDocument));
```

**Then:**
```bash
npm start  # or npm run dev
```

**Visit:** `http://localhost:5000/api-docs`

---

## 🧪 Testing Workflow

### Step 1: Start Your Backend
```bash
cd D:\prinetrade\backend
npm install  # if needed
node server.js
```

### Step 2: Start Your Frontend
```bash
cd D:\prinetrade\frontend
npm run dev
```

### Step 3: Test API with Postman

**Test Sequence:**
1. **Register** → New user account
2. **Login** → Get JWT token (auto-saved)
3. **Create Task** → Make a new task (task ID auto-saved)
4. **Get All Tasks** → List all tasks
5. **Update Task** → Mark as completed
6. **Delete Task** → Remove a task

---

## 📋 Understanding Roles

| Action | Regular User | Admin |
|--------|--------------|-------|
| See own tasks | ✅ | ✅ |
| See all tasks | ❌ | ✅ |
| Update own tasks | ✅ | ✅ |
| Update any task | ❌ | ✅ |
| Delete own tasks | ✅ | ✅ |
| Delete any task | ❌ | ✅ |

### To Create an Admin (for testing):

**Method 1: Using curl**
```bash
curl -X POST http://localhost:5000/api/v1/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Admin User",
    "email": "admin@example.com",
    "password": "AdminPass123",
    "role": "admin"
  }'
```

**Method 2: Direct MySQL**
```sql
UPDATE Users SET role = 'admin' WHERE email = 'your-email@example.com';
```

---

## 🔑 Important Endpoints

### Authentication
- `POST /auth/register` - Create new account
- `POST /auth/login` - Login and get token

### Tasks (Require Token)
- `GET /tasks` - List all tasks
- `POST /tasks` - Create new task
- `PUT /tasks/{id}` - Update task (change status/title)
- `DELETE /tasks/{id}` - Delete task

---

## 📝 Example API Calls

### Register
```bash
curl -X POST http://localhost:5000/api/v1/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "John Doe",
    "email": "john@test.com",
    "password": "MyPass123"
  }'
```

### Login (get token)
```bash
curl -X POST http://localhost:5000/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "john@test.com",
    "password": "MyPass123"
  }'
```

**Response includes token:**
```json
{
  "success": true,
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": { "id": 1, "name": "John Doe", "role": "user" }
}
```

### Create Task (use token from login)
```bash
curl -X POST http://localhost:5000/api/v1/tasks \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "My First Task",
    "description": "This is a test task",
    "status": "pending"
  }'
```

### Get All Tasks
```bash
curl -X GET http://localhost:5000/api/v1/tasks \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

### Update Task Status
```bash
curl -X PUT http://localhost:5000/api/v1/tasks/1 \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -H "Content-Type: application/json" \
  -d '{"status": "completed"}'
```

---

## 🐛 Troubleshooting

### "Invalid credentials" when logging in
- ✅ Make sure you registered first
- ✅ Check email and password are correct
- ✅ Password is case-sensitive

### "Not authenticated" error
- ✅ You need to login first and get a token
- ✅ Make sure Authorization header is included
- ✅ Token format should be: `Bearer <token>`

### "Not authorized to update this task"
- ✅ You can only update/delete your own tasks (unless admin)
- ✅ Try creating a task first, then update it

### CORS errors
- ✅ Make sure `cors` is enabled in server.js
- ✅ Check backend is running on port 5000

### Token expired
- ✅ Tokens expire after some time
- ✅ Login again to get a new token

---

## 📊 API Response Codes

| Code | Meaning | Example |
|------|---------|---------|
| 200 | Success | GET, PUT operations |
| 201 | Created | POST operations |
| 400 | Bad Request | Invalid input |
| 401 | Unauthorized | Missing/invalid token |
| 403 | Forbidden | Don't have permission |
| 404 | Not Found | Task doesn't exist |
| 500 | Server Error | Database/server issue |

---

## 🎓 Learning Resources

### For understanding JWT:
- https://jwt.io/ - Interactive JWT decoder
- https://tools.ietf.org/html/rfc7519 - JWT specification

### For REST API best practices:
- https://restfulapi.net/
- https://swagger.io/specification/

### For Postman:
- https://learning.postman.com/
- Postman in-app tutorials

---

## ✅ Checklist for First Test

- [ ] Backend is running (`node server.js`)
- [ ] Frontend is running (`npm run dev`)
- [ ] Postman is installed
- [ ] Postman collection imported
- [ ] Postman environment variables set (base_url)
- [ ] Tested "Register User"
- [ ] Tested "Login User"
- [ ] Tested "Create Task"
- [ ] Tested "Get All Tasks"
- [ ] Tested "Update Task"
- [ ] Tested "Delete Task"

---

## 🚀 Next Steps

1. ✅ Test all endpoints with Postman
2. ✅ Verify frontend and backend work together
3. ✅ Understand the role-based access system
4. ✅ Try creating admin user and test differences
5. ✅ Review API documentation for any questions

---

**Questions?** Check [API_DOCUMENTATION.md](./API_DOCUMENTATION.md) for more details!

**Last Updated:** June 2024
