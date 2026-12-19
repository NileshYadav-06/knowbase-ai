import { AppError } from '../lib/errors.js';

// Checks the request body against a zod schema before the controller runs.
// After this, req.body holds only the fields the schema knows about.
export function validateBody(schema) {
  return (req, res, next) => {
    const result = schema.safeParse(req.body ?? {});

    if (!result.success) {
      // Keep the first message for each field, e.g. { email: 'Enter a valid email address' }
      const fields = {};
      for (const issue of result.error.issues) {
        const fieldName = issue.path.join('.');
        if (fieldName && !fields[fieldName]) {
          fields[fieldName] = issue.message;
        }
      }
      throw new AppError(400, 'VALIDATION_ERROR', 'Please check the form and try again.', fields);
    }

    req.body = result.data;
    next();
  };
}
