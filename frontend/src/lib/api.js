// All calls to our backend go through this file, so errors
// look the same everywhere in the app.

export class ApiError extends Error {
  constructor(status, code, message, fields) {
    super(message);
    this.status = status; // 0 means we never got an answer
    this.code = code;
    this.fields = fields || {}; // e.g. { email: "Enter a valid email address" }
  }
}

async function sendRequest(method, path, body) {
  const options = { method };
  if (body !== undefined) {
    options.headers = { "Content-Type": "application/json" };
    options.body = JSON.stringify(body);
  }

  let response;
  try {
    response = await fetch(`/api${path}`, options);
  } catch {
    throw new ApiError(0, "NETWORK_ERROR", "We couldn't reach the server. Check your connection and try again.");
  }

  // 204 means "done, nothing to send back"
  if (response.status === 204) {
    return null;
  }

  // If Express is not running, Next.js answers with plain text instead of JSON
  const data = await response.json().catch(() => null);

  if (!response.ok || !data) {
    const error = data?.error;
    throw new ApiError(
      response.status,
      error?.code || "UNKNOWN_ERROR",
      error?.message || "The server is not responding. Please try again in a moment.",
      error?.fields,
    );
  }
  return data;
}

export const api = {
  get: (path) => sendRequest("GET", path),
  post: (path, body) => sendRequest("POST", path, body),
};
