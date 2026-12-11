import Joi from 'joi';

export const configValidationSchema = Joi.object({
  PORT: Joi.number().port().default(3000),
  CORS_ORIGINS: Joi.string().default(
    'http://localhost:3000,http://localhost:5173',
  ),
  APP_URL: Joi.string().uri().default('http://localhost:3000'),
  UPLOAD_DIR: Joi.string().default('uploads'),
  AI_PROVIDER: Joi.string().valid('fake', 'openai').default('fake'),
  OPENAI_API_KEY: Joi.string().allow('').optional(),
  OPENAI_MODEL: Joi.string().default('gpt-4o-mini'),
  JWT_SECRET: Joi.string().optional(),
  REDIS_HOST: Joi.string().optional(),
  REDIS_PORT: Joi.number().port().optional(),
  REDIS_USERNAME: Joi.string().allow('').optional(),
  REDIS_PASSWORD: Joi.string().allow('').optional(),
  REDIS_TLS: Joi.string().valid('true', 'false').default('false'),
}).unknown(true);
