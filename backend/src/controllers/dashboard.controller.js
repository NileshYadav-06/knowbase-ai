import { getDashboard } from '../services/dashboard.service.js';

// GET /api/dashboard
export async function getOverview(req, res) {
  res.json(await getDashboard(req.user.id));
}
