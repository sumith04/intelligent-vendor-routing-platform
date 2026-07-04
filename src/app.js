import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import routes from './routes/index.js';
import requestLogger from './middleware/requestLogger.js';
import errorHandler from './middleware/errorHandler.js';
import ApiError from './utils/apiError.js';
import { STATUS_CODES } from './constants/statusCodes.js';

// Initialize the Express framework instance
const app = express();

// 1. Configure global security header configurations
app.use(helmet());

// 2. Enable Cross-Origin Resource Sharing
app.use(cors());

// 3. Configure built-in body parsing utilities
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// 4. Request Logger Middleware (Morgan integrated with Winston stream)
app.use(requestLogger);

// 5. Register application routes
app.use(routes);

// 6. Handle unrecognized routes (404 Fallback)
app.use((req, res, next) => {
  const error = new ApiError(
    STATUS_CODES.NOT_FOUND,
    `Route resource not found: ${req.method} ${req.originalUrl}`,
    [],
    true
  );
  next(error);
});

// 7. Global Error Handler Middleware
app.use(errorHandler);

export default app;
