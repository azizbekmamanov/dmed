import db from '../config/db.js';

const insertStmt = db.prepare(`
  INSERT INTO audit_logs (user_id, actor_name, actor_role, action, entity, entity_id, ip, user_agent, meta, status)
  VALUES (@user_id, @actor_name, @actor_role, @action, @entity, @entity_id, @ip, @user_agent, @meta, @status)
`);

/**
 * Records an immutable audit entry. Never throws into the request path —
 * audit failures are logged but must not break the user action.
 */
export function recordAudit({
  req = null,
  user = null,
  action,
  entity = null,
  entityId = null,
  meta = null,
  status = 'success',
}) {
  try {
    const actor = user || req?.user || null;
    insertStmt.run({
      user_id: actor?.id ?? null,
      actor_name: actor?.full_name ?? actor?.username ?? null,
      actor_role: actor?.role ?? null,
      action,
      entity,
      entity_id: entityId ?? null,
      ip: req?.ip ?? null,
      user_agent: req?.get?.('user-agent') ?? null,
      meta: meta ? JSON.stringify(meta) : null,
      status,
    });
  } catch (err) {
    // Audit must be best-effort; surface but don't break the flow.
    console.error('[audit] failed to record entry:', err.message);
  }
}

export default recordAudit;
