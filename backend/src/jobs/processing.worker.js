import { processNextDocument } from '../services/processing.service.js';

const PAUSE_MS = 2000;

// Runs in the background for as long as the server runs.
// Uploads only save the file and set the status to "processing". This worker
// looks for such documents every 2 seconds and handles them one by one, so the
// user never has to wait for a slow request.
//
// The status in the database is our to-do list. That is why nothing
// gets lost when the server restarts.
export async function startProcessingWorker() {
  while (true) {
    try {
      const didWork = await processNextDocument();
      if (didWork) {
        // There may be more, so look again right away
        continue;
      }
    } catch (err) {
      // For example: the database is not reachable. Try again after the pause.
      console.error('[worker] Could not check for documents:', err.code || err.name);
    }
    await new Promise((resolve) => setTimeout(resolve, PAUSE_MS));
  }
}
