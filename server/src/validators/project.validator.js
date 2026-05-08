import Joi from 'joi';

export const createProjectSchema = Joi.object({
  name: Joi.string().trim().min(3).max(100).required(),
  description: Joi.string().trim().max(500).optional(),
  deadline: Joi.date().optional().allow(null),
});

export const updateProjectSchema = Joi.object({
  name: Joi.string().trim().min(3).max(100).optional(),
  description: Joi.string().trim().max(500).optional().allow(null),
  deadline: Joi.date().optional().allow(null),
  is_archived: Joi.boolean().optional(),
});

export const addMemberSchema = Joi.object({
  email: Joi.string().email().lowercase().required(),
});

export function validateRequest(schema) {
  return (req, res, next) => {
    const { error, value } = schema.validate(req.body, {
      abortEarly: false,
      stripUnknown: true,
    });

    if (error) {
      const details = error.details.map((err) => ({
        field: err.path.join('.'),
        message: err.message,
      }));
      return res.status(400).json({
        success: false,
        error: {
          code: 'VALIDATION_ERROR',
          message: 'Validation failed',
          details,
        },
      });
    }

    req.validatedData = value;
    next();
  };
}

export function validateUUID(paramName = 'id') {
  return (req, res, next) => {
    const id = req.params[paramName];
    const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

    if (!uuidRegex.test(id)) {
      return res.status(400).json({
        success: false,
        error: {
          code: 'VALIDATION_ERROR',
          message: 'Invalid UUID format',
        },
      });
    }
    next();
  };
}
