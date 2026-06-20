import db from '../config/db.js';
import asyncHandler from '../utils/asyncHandler.js';

export const listAudit = asyncHandler(async (req, res) => {
  const { action, status, userId, page = 1, limit = 30 } = req.query;
  const offset = (Number(page) - 1) * Number(limit);
  const where = [];
  const params = {};
  if (action) { where.push('action = @action'); params.action = action; }
  if (status) { where.push('status = @status'); params.status = status; }
  if (userId) { where.push('user_id = @userId'); params.userId = Number(userId); }
  const whereSql = where.length ? `WHERE ${where.join(' AND ')}` : '';

  const total = db.prepare(`SELECT COUNT(*) n FROM audit_logs ${whereSql}`).get(params).n;
  const rows = db.prepare(`
    SELECT * FROM audit_logs ${whereSql}
    ORDER BY created_at DESC LIMIT @limit OFFSET @offset
  `).all({ ...params, limit: Number(limit), offset });

  res.json({
    data: rows.map((r) => ({ ...r, meta: r.meta ? JSON.parse(r.meta) : null })),
    pagination: { page: Number(page), limit: Number(limit), total, pages: Math.ceil(total / Number(limit)) },
  });
});
