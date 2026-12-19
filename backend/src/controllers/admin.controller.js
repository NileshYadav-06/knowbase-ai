import { getOverview, listAccounts } from '../services/admin.service.js';
import { getSystemStatus } from '../services/status.service.js';

// GET /api/admin/status
export async function status(req, res) {
  res.json(await getSystemStatus());
}

// GET /api/admin/overview
export async function overview(req, res) {
  res.json(await getOverview());
}

// GET /api/admin/accounts
export async function accounts(req, res) {
  res.json(await listAccounts(req.filters));
}
