const ts = () => new Date().toISOString();
const colors = { info: '\x1b[36m', warn: '\x1b[33m', error: '\x1b[31m', reset: '\x1b[0m' };

const log = (level, ...args) =>
  console[level === 'error' ? 'error' : 'log'](
    `${colors[level] || ''}[${ts()}] ${level.toUpperCase()}${colors.reset}`,
    ...args
  );

export const logger = {
  info: (...a) => log('info', ...a),
  warn: (...a) => log('warn', ...a),
  error: (...a) => log('error', ...a),
};

export default logger;
