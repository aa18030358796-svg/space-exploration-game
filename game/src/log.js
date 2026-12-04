// The discovery log: every scan, haul and find, in mission time, newest last.
// The panel shows the tail; the end screen shows the whole story.
export function createLog() {
  return { entries: [] };
}

/** Add one line stamped with the mission clock (seconds since launch). */
export function addLog(log, elapsedSeconds, text) {
  const minutes = Math.floor(elapsedSeconds / 60);
  const seconds = Math.floor(elapsedSeconds % 60);
  const stamp = `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
  log.entries.push({ stamp, text });
  if (log.entries.length > 40) log.entries.shift();
}

/** The last `count` entries, for the bottom panel. */
export function recentLog(log, count) {
  return log.entries.slice(-count);
}
