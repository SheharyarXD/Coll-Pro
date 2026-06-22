import * as fs from 'node:fs';
import * as path from 'node:path';

export function cleanupOldLogs({
  logsDir = path.resolve(process.cwd(), 'logs'),
  keepDays = 5,
  prefix = 'app-',
}: {
  logsDir?: string;
  keepDays?: number;
  prefix?: string;
} = {}) {
  try {
    if (!fs.existsSync(logsDir)) return;

    const now = Date.now();
    const cutoff = now - keepDays * 24 * 60 * 60 * 1000;

    const files = fs.readdirSync(logsDir);

    for (const file of files) {
      // only delete files like app-YYYY-MM-DD.log (or same prefix)
      if (!file.startsWith(prefix) || !file.endsWith('.log')) continue;

      const full = path.join(logsDir, file);

      let stat: fs.Stats;
      try {
        stat = fs.statSync(full);
      } catch {
        continue;
      }

      // use mtime (last modified)
      if (stat.mtimeMs < cutoff) {
        fs.unlinkSync(full);
      }
    }
  } catch (e) {
    // don’t crash app because of log cleanup
    console.error('Log cleanup failed:', e);
  }
}
