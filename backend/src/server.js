import { createApp } from './app.js';
import { env } from './config/env.js';
import { startProcessingWorker } from './jobs/processing.worker.js';

const app = createApp();

app.listen(env.port, () => {
  console.log(`Knowbase API running on http://localhost:${env.port}`);
  startProcessingWorker();
});
