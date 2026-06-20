import ApiError from '../utils/ApiError.js';

/**
 * Validates req.body / req.query / req.params against a Zod schema and
 * replaces them with the parsed (coerced, stripped) values.
 */
export const validate = (schema, source = 'body') => (req, _res, next) => {
  const result = schema.safeParse(req[source]);
  if (!result.success) {
    const details = result.error.issues.map((i) => ({
      field: i.path.join('.'),
      message: i.message,
    }));
    return next(ApiError.badRequest('Validation failed', details));
  }
  req[source] = result.data;
  next();
};

export default validate;
