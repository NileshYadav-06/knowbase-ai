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

// auth-context.jsx listens for this event and sends the user to the login page
export const SESSION_EXPIRED_EVENT = "knowbase:session-expired";

function createNetworkError() {
  return new ApiError(0, "NETWORK_ERROR", "We couldn't reach the server. Check your connection and try again.");
}

// "data" is the JSON answer, or null if Express is not running
// (then Next.js answers with plain text instead)
function createErrorFromAnswer(status, data) {
  const error = data?.error;
  if (error?.code === "NOT_LOGGED_IN") {
    window.dispatchEvent(new Event(SESSION_EXPIRED_EVENT));
  }
  return new ApiError(
    status,
    error?.code || "UNKNOWN_ERROR",
    error?.message || "The server is not responding. Please try again in a moment.",
    error?.fields,
  );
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
    throw createNetworkError();
  }

  // 204 means "done, nothing to send back"
  if (response.status === 204) {
    return null;
  }

  const data = await response.json().catch(() => null);
  if (!response.ok || !data) {
    throw createErrorFromAnswer(response.status, data);
  }
  return data;
}

// Uploads one file. onProgress is called with a number from 0 to 1.
// fetch can't report upload progress, so this uses the older XMLHttpRequest.
function uploadFile(path, file, onProgress) {
  return new Promise((resolve, reject) => {
    const form = new FormData();
    form.append("file", file);

    const request = new XMLHttpRequest();
    request.open("POST", `/api${path}`);
    request.responseType = "json";

    request.upload.onprogress = (event) => {
      if (event.lengthComputable) {
        onProgress(event.loaded / event.total);
      }
    };
    request.onload = () => {
      const isSuccess = request.status >= 200 && request.status < 300;
      if (isSuccess && request.response) {
        resolve(request.response);
      } else {
        reject(createErrorFromAnswer(request.status, request.response));
      }
    };
    request.onerror = () => reject(createNetworkError());

    request.send(form);
  });
}

export const api = {
  get: (path) => sendRequest("GET", path),
  post: (path, body) => sendRequest("POST", path, body),
  patch: (path, body) => sendRequest("PATCH", path, body),
  delete: (path, body) => sendRequest("DELETE", path, body),
  uploadFile,
};
