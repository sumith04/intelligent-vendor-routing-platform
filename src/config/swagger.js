import swaggerJsdoc from 'swagger-jsdoc';
import { env } from './env.js';

// Swagger configuration options
const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Intelligent Vendor Routing Platform API Documentation',
      version: '1.0.0',
      description: 'Swagger API documentation for the Intelligent Vendor Routing Platform (Signzy style) API endpoints.',
      contact: {
        name: 'Backend Engineering Team',
      },
    },
    servers: [
      {
        url: `http://localhost:${env.port}/api/v1`,
        description: 'Development/Local Server',
      },
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
          description: 'Enter your JWT token to authorize access to endpoints.',
        },
      },
    },
    security: [
      {
        bearerAuth: [],
      },
    ],
  },
  // Paths to files containing OpenAPI documentation annotations
  apis: ['./src/**/*.js'],
};

export const swaggerSpec = swaggerJsdoc(options);
export default swaggerSpec;
