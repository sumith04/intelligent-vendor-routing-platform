import dotenv from 'dotenv';
import Joi from 'joi';

// Load environmental variables from .env file
dotenv.config();

const envSchema = Joi.object({
  PORT: Joi.number().default(5000),
  NODE_ENV: Joi.string()
    .valid('development', 'production', 'test')
    .default('development'),
  MONGO_URI: Joi.string()
    .required()
    .description('MongoDB Connection string'),
  JWT_SECRET: Joi.string()
    .required()
    .description('JWT signing secret key'),
  LOG_LEVEL: Joi.string()
    .valid('error', 'warn', 'info', 'http', 'verbose', 'debug', 'silly')
    .default('info'),
  GEMINI_API_KEY: Joi.string()
    .allow('')
    .optional()
    .default('')
})
  .unknown()
  .required();

const { value: envVars, error } = envSchema.validate(process.env);

if (error) {
  throw new Error(`Environment validation config error: ${error.message}`);
}

export const env = {
  port: envVars.PORT,
  env: envVars.NODE_ENV,
  mongoUri: envVars.MONGO_URI,
  jwtSecret: envVars.JWT_SECRET,
  logLevel: envVars.LOG_LEVEL,
  geminiApiKey: envVars.GEMINI_API_KEY
};
