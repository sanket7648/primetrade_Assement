# Primetrade Backend API

A Node.js/Express backend API for the Primetrade application with JWT authentication, MySQL database, and RESTful endpoints for user authentication and task management.

## Prerequisites

- Node.js (v14 or higher)
- npm or yarn
- MySQL database access
- Git

## Installation

1. **Clone the repository**
   ```bash
   cd d:\prinetrade\backend
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   - Copy `.env.example` to `.env.local` or create a `.env` file
   - Configure the following variables:
     ```
     PORT=5000
     DB_HOST=your_mysql_host
     DB_USER=your_db_user
     DB_PASS=your_db_password
     DB_PORT=3306
     DB_NAME=your_database_name
     JWT_SECRET=your_jwt_secret_key
     ```

4. **Verify database connection**
   - Ensure MySQL server is running
   - Database will auto-sync on server startup

## Running the Server

### Development Mode
```bash
node server.js
```

The server will:
- Start on the configured PORT (default: 5000)
- Auto-sync database tables
- Print confirmation message: `🚀 Server running on port 5000`

### CORS Configuration
The backend is configured with CORS enabled for frontend communication. Update the CORS settings in `server.js` if needed.

## API Endpoints

### Authentication Routes (`/api/v1/auth`)
- `POST /api/v1/auth/register` - Register a new user
- `POST /api/v1/auth/login` - User login (returns JWT token)

### Task Routes (`/api/v1/tasks`)
- `GET /api/v1/tasks` - Fetch all tasks (requires authentication)
- `POST /api/v1/tasks` - Create a new task (requires authentication)
- `PUT /api/v1/tasks/:id` - Update a task (requires authentication)
- `DELETE /api/v1/tasks/:id` - Delete a task (requires authentication)

## Project Structure

```
backend/
├── config/
│   └── db.js                 # Database configuration & connection
├── controllers/
│   ├── authController.js     # Authentication logic
│   └── taskController.js     # Task management logic
├── middleware/
│   └── authMiddleware.js     # JWT authentication middleware
├── models/
│   ├── User.js              # User model (Sequelize)
│   └── Task.js              # Task model (Sequelize)
├── routes/
│   ├── authRoutes.js        # Authentication routes
│   └── taskRoutes.js        # Task routes
├── .env.example             # Environment variables template
├── .env.local               # Local environment variables (git ignored)
├── package.json             # Dependencies and scripts
└── server.js                # Main server file
```

## Technologies Used

- **Express.js** - Web framework
- **Sequelize** - ORM for MySQL
- **MySQL2** - MySQL driver
- **jsonwebtoken** - JWT token generation and verification
- **bcryptjs** - Password hashing
- **cors** - Cross-Origin Resource Sharing
- **dotenv** - Environment variable management
- **express-validator** - Input validation

## Authentication

The API uses JWT (JSON Web Tokens) for authentication:

1. User registers or logs in
2. Server returns JWT token
3. Client stores token in localStorage
4. Client includes token in Authorization header for protected routes
5. Middleware validates token before processing request

## Database

- **Type**: MySQL
- **ORM**: Sequelize (v6.37.8)
- **Auto-sync**: Enabled with `alter: true` to update tables without data loss

## Error Handling

- Database connection errors are logged to console
- API returns appropriate HTTP status codes
- Validation errors are returned with detailed messages

## Security Considerations

- JWT secret should be complex and stored securely
- Passwords are hashed using bcryptjs
- CORS is enabled - configure allowed origins in production
- Input validation on all routes
- Environment variables should never be committed to version control

## Troubleshooting

### Database Connection Error
- Verify MySQL server is running
- Check database credentials in `.env` file
- Ensure database exists or has auto-create privileges

### PORT Already in Use
- Change PORT in `.env` file
- Or kill the process using that port

### JWT Issues
- Ensure JWT_SECRET is set in `.env`
- Check token expiration
- Verify token format in Authorization header: `Bearer <token>`

## Support

For issues or questions, check the logs in the terminal where the server is running.
