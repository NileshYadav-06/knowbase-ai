import { AppError } from '../lib/errors.js';

// Keeps the first message for each field, e.g. { email: 'Enter a valid email address' }
function getFieldMessages(zodError) {
  const fields = {};
  for (const issue of zodError.issues) {
    const fieldName = issue.path.join('.');
    if (fieldName && !fields[fieldName]) {
      fields[fieldName] = issue.message;
    }
  }
  return fields;
}

// Checks the request body against a zod schema before the controller runs.
// After this, req.body holds only the fields the schema knows about.
export function validateBody(schema) {
  return (req, res, next) => {
    const result = schema.safeParse(req.body ?? {});

    if (!result.success) {
      const fields = getFieldMessages(result.error);
      throw new AppError(400, 'VALIDATION_ERROR', 'Please check the form and try again.', fields);
    }

    req.body = result.data;
    next();
  };
}

// The same for the part of the address after "?".
// Express does not let us replace req.query, so the result goes in req.filters.
export function validateQuery(schema) {
  return (req, res, next) => {
    const result = schema.safeParse(req.query);

    if (!result.success) {
      const fields = getFieldMessages(result.error);
      throw new AppError(400, 'VALIDATION_ERROR', 'These filters are not valid.', fields);
    }

    req.filters = result.data;
    next();
  };
}
