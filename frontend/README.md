# Primetrade Frontend

A modern React + TypeScript frontend application for the Primetrade platform with user authentication, task management, and responsive UI.

## Prerequisites

- Node.js (v16 or higher)
- npm or yarn
- Git

## Installation

1. **Navigate to frontend directory**
   ```bash
   cd d:\prinetrade\frontend\frontend
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   - Copy `.env.example` to `.env.local` or create a `.env.local` file
   - Configure the following variables:
     ```
     VITE_API_URL=http://localhost:5000/api/v1
     ```

## Running the Application

### Development Server
```bash
npm run dev
```

The development server will:
- Start on `http://localhost:5173` (default Vite port)
- Hot-reload on file changes
- Proxy API requests to `http://localhost:5000` (configured in vite.config.ts)

### Production Build
```bash
npm run build
```

Creates an optimized production build in the `dist/` directory.

### Preview Production Build
```bash
npm run preview
```

Serves the production build locally for testing.

### Linting
```bash
npm run lint
```

Checks code quality with ESLint.

## Project Structure

```
frontend/
├── src/
│   ├── pages/
│   │   ├── Login.tsx          # User login page
│   │   ├── Register.tsx       # User registration page
│   │   └── Dashboard.tsx      # Main dashboard (task management)
│   ├── api.ts                 # Axios configuration & API client
│   ├── types.ts               # TypeScript type definitions
│   ├── App.tsx                # Main App component
│   ├── App.css                # App styles
│   ├── main.tsx               # React entry point
│   ├── index.css              # Global styles
│   └── assets/                # Static assets
├── public/                    # Static files
├── .env.local                 # Local environment variables (git ignored)
├── .env.example               # Environment variables template
├── vite.config.ts             # Vite configuration with API proxy
├── tsconfig.json              # TypeScript configuration
├── tsconfig.app.json          # App-specific TypeScript config
├── tsconfig.node.json         # Node-specific TypeScript config
├── eslint.config.js           # ESLint configuration
├── package.json               # Dependencies and scripts
└── README.md                  # This file
```

## Technologies Used

- **React** (v19.2.6) - UI library
- **TypeScript** (v6.0.2) - Type-safe JavaScript
- **Vite** (v8.0.12) - Build tool and dev server
- **Axios** (v1.7.7) - HTTP client for API requests
- **React DOM** (v19.2.6) - React DOM rendering
- **ESLint** - Code quality tool

## Features

### Authentication
- User registration with email and password
- User login with JWT token storage
- Automatic JWT token attachment to API requests
- Logout functionality

### Task Management
- View all tasks on dashboard
- Create new tasks
- Update task status
- Delete tasks
- Task filtering and organization

### Security
- JWT token stored in localStorage
- Secure API communication
- Protected routes (require authentication)
- Automatic token refresh on requests

## Environment Variables

| Variable | Description | Example |
|----------|-------------|---------|
| `VITE_API_URL` | Backend API base URL | `http://localhost:5000/api/v1` |

## API Communication

The frontend communicates with the backend through Axios with automatic JWT token handling:

```typescript
// Configured in src/api.ts
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
});

// Automatically adds JWT token to all requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token && config.headers) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});
```

## Available API Endpoints

### Authentication
- `POST /auth/register` - Register new user
- `POST /auth/login` - User login

### Tasks
- `GET /tasks` - Fetch all tasks
- `POST /tasks` - Create new task
- `PUT /tasks/:id` - Update task
- `DELETE /tasks/:id` - Delete task

## Type Safety

The application uses TypeScript for type safety. All API responses and component props are typed in `src/types.ts`.

## Development Workflow

1. **Start backend server** (in `d:\prinetrade\backend`)
   ```bash
   node server.js
   ```

2. **Start frontend dev server** (in `d:\prinetrade\frontend\frontend`)
   ```bash
   npm run dev
   ```

3. **Open browser** and navigate to `http://localhost:5173`

4. **Test authentication flow**:
   - Register a new account on the Register page
   - Log in with credentials
   - JWT token is automatically stored and used for API requests
   - Access Dashboard to manage tasks

## Code Quality

### Linting
```bash
npm run lint
```

### TypeScript Compilation
```bash
npm run build
```

This runs TypeScript compiler check and Vite build.

## Production Deployment

1. **Build the application**
   ```bash
   npm run build
   ```

2. **Deploy the `dist/` folder** to your hosting service (Vercel, Netlify, Azure, etc.)

3. **Update `VITE_API_URL`** environment variable to point to production backend

4. **Configure CORS** on backend to allow your frontend domain

## Troubleshooting

### API Requests Failing
- Ensure backend is running on `http://localhost:5000`
- Check `VITE_API_URL` in `.env.local`
- Verify CORS is enabled on backend
- Check browser console for error details

### JWT Token Issues
- Clear localStorage and log in again
- Verify backend is issuing valid tokens
- Check token expiration time

### Build Errors
- Run `npm install` to ensure all dependencies are installed
- Check TypeScript errors with `npm run build`
- Clear `node_modules` and reinstall if issues persist

### Port Already in Use
- Vite dev server will use next available port if 5173 is busy
- Check terminal output for the actual port number

## Performance Optimization

- Code splitting with dynamic imports
- CSS optimization during build
- Tree-shaking unused code
- Image optimization

## Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)

## Contributing

- Follow ESLint rules
- Use TypeScript for type safety
- Test authentication and API communication
- Keep components modular and reusable

## Support

For issues or questions about the frontend, check:
- Browser console (F12) for error messages
- Network tab for API request/response details
- Terminal output from `npm run dev`
