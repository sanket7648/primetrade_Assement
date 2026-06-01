const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const fs = require('fs');
const path = require('path');
const sequelize = require('./config/db');
const swaggerUi = require('swagger-ui-express');

dotenv.config();
const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Models
require('./models/User');
require('./models/Task');

const authRoutes = require('./routes/authRoutes');
const taskRoutes = require('./routes/taskRoutes');

// Middleware
app.use(cors());
app.use(express.json());

// Swagger specification
const swaggerSpec = {
  openapi: '3.0.0',
  info: {
    title: 'Primetrade API',
    description: 'REST API for Primetrade task management system with JWT authentication and role-based access control',
    version: '1.0.0',
    contact: {
      name: 'API Support',
      email: 'support@primetrade.com'
    }
  },
  servers: [
    {
      url: 'http://localhost:5000/api/v1',
      description: 'Development Server'
    },
    {
      url: process.env.API_URL || 'http://localhost:5000/api/v1',
      description: 'Production Server'
    }
  ],
  components: {
    securitySchemes: {
      BearerAuth: {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT'
      }
    },
    schemas: {
      User: {
        type: 'object',
        properties: {
          id: { type: 'integer', example: 1 },
          name: { type: 'string', example: 'John Doe' },
          email: { type: 'string', format: 'email', example: 'john@example.com' },
          role: { type: 'string', enum: ['user', 'admin'], example: 'user' },
          createdAt: { type: 'string', format: 'date-time' },
          updatedAt: { type: 'string', format: 'date-time' }
        }
      },
      Task: {
        type: 'object',
        properties: {
          id: { type: 'integer', example: 1 },
          title: { type: 'string', example: 'Complete project' },
          description: { type: 'string', example: 'Finish the REST API' },
          status: { type: 'string', enum: ['pending', 'completed'], example: 'pending' },
          userId: { type: 'integer', example: 1 },
          createdAt: { type: 'string', format: 'date-time' },
          updatedAt: { type: 'string', format: 'date-time' }
        }
      },
      AuthResponse: {
        type: 'object',
        properties: {
          success: { type: 'boolean', example: true },
          token: { type: 'string', example: 'eyJhbGciOiJIUzI1NiIs...' },
          user: { $ref: '#/components/schemas/User' }
        }
      },
      Error: {
        type: 'object',
        properties: {
          success: { type: 'boolean', example: false },
          message: { type: 'string', example: 'Error message' }
        }
      }
    }
  },
  paths: {
    '/auth/register': {
      post: {
        tags: ['Authentication'],
        summary: 'Register a new user',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  name: { type: 'string', example: 'John Doe' },
                  email: { type: 'string', format: 'email', example: 'john@example.com' },
                  password: { type: 'string', example: 'SecurePassword123' }
                },
                required: ['name', 'email', 'password']
              }
            }
          }
        },
        responses: {
          201: {
            description: 'User registered successfully',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    success: { type: 'boolean', example: true },
                    user: { $ref: '#/components/schemas/User' }
                  }
                }
              }
            }
          },
          400: {
            description: 'Invalid input or email already exists',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/Error' }
              }
            }
          }
        }
      }
    },
    '/auth/login': {
      post: {
        tags: ['Authentication'],
        summary: 'Login user',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  email: { type: 'string', format: 'email', example: 'john@example.com' },
                  password: { type: 'string', example: 'SecurePassword123' }
                },
                required: ['email', 'password']
              }
            }
          }
        },
        responses: {
          200: {
            description: 'Login successful',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/AuthResponse' }
              }
            }
          },
          401: {
            description: 'Invalid credentials',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/Error' }
              }
            }
          }
        }
      }
    },
    '/tasks': {
      get: {
        tags: ['Tasks'],
        summary: 'Get all tasks (filtered by role)',
        description: 'Admin users see all tasks, regular users see only their own tasks',
        security: [{ BearerAuth: [] }],
        responses: {
          200: {
            description: 'List of tasks',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    success: { type: 'boolean', example: true },
                    data: {
                      type: 'array',
                      items: { $ref: '#/components/schemas/Task' }
                    }
                  }
                }
              }
            }
          },
          401: {
            description: 'Unauthorized - missing or invalid token'
          }
        }
      },
      post: {
        tags: ['Tasks'],
        summary: 'Create a new task',
        security: [{ BearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  title: { type: 'string', example: 'Complete API docs' },
                  description: { type: 'string', example: 'Write comprehensive API documentation' },
                  status: { type: 'string', enum: ['pending', 'completed'], example: 'pending' }
                },
                required: ['title']
              }
            }
          }
        },
        responses: {
          201: {
            description: 'Task created successfully',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    success: { type: 'boolean', example: true },
                    data: { $ref: '#/components/schemas/Task' }
                  }
                }
              }
            }
          },
          400: {
            description: 'Invalid input'
          },
          401: {
            description: 'Unauthorized'
          }
        }
      }
    },
    '/tasks/{id}': {
      put: {
        tags: ['Tasks'],
        summary: 'Update a task',
        description: 'Users can only update their own tasks; admins can update any task',
        security: [{ BearerAuth: [] }],
        parameters: [
          {
            name: 'id',
            in: 'path',
            required: true,
            schema: { type: 'integer' }
          }
        ],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  title: { type: 'string', example: 'Updated task title' },
                  description: { type: 'string', example: 'Updated description' },
                  status: { type: 'string', enum: ['pending', 'completed'], example: 'completed' }
                }
              }
            }
          }
        },
        responses: {
          200: {
            description: 'Task updated successfully',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    success: { type: 'boolean', example: true },
                    data: { $ref: '#/components/schemas/Task' }
                  }
                }
              }
            }
          },
          403: {
            description: 'Forbidden - cannot update other user\'s task'
          },
          404: {
            description: 'Task not found'
          },
          401: {
            description: 'Unauthorized'
          }
        }
      },
      delete: {
        tags: ['Tasks'],
        summary: 'Delete a task',
        description: 'Users can only delete their own tasks; admins can delete any task',
        security: [{ BearerAuth: [] }],
        parameters: [
          {
            name: 'id',
            in: 'path',
            required: true,
            schema: { type: 'integer' }
          }
        ],
        responses: {
          200: {
            description: 'Task deleted successfully',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    success: { type: 'boolean', example: true },
                    message: { type: 'string', example: 'Task deleted' }
                  }
                }
              }
            }
          },
          403: {
            description: 'Forbidden - cannot delete other user\'s task'
          },
          404: {
            description: 'Task not found'
          },
          401: {
            description: 'Unauthorized'
          }
        }
      }
    }
  }
};

// Write swagger.json file on startup
const swaggerJsonPath = path.join(__dirname, 'swagger.json');
fs.writeFileSync(swaggerJsonPath, JSON.stringify(swaggerSpec, null, 2), 'utf-8');
console.log(`✅ Swagger documentation generated at ${swaggerJsonPath}`);

// Serve Swagger UI
app.use('/api/v1/docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec, {
  swaggerOptions: {
    url: '/swagger.json',
    persistAuthorization: true
  },
  customCss: '.swagger-ui .topbar { display: none }',
  customSiteTitle: 'Primetrade API Docs'
}));

// Serve swagger.json file
app.get('/swagger.json', (req, res) => {
  res.json(swaggerSpec);
});

app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/tasks', taskRoutes);

// Sync Database
sequelize.sync({ alter: true }) // 'alter: true' updates tables to match models without dropping them
  .then(() => console.log('MySQL Database Connected & Synced'))
  .catch((err) => console.error('DB Connection Error:', err));

// Basic route to test
app.get('/', (req, res) => {
  res.send('Primetrade API is running...');
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));