// Backend service using PowerShell to query Windows Event Logs.
// It collects system power related events and returns a normalized array.
const { exec } = require('child_process');

// Power-related event IDs (System log):
// 6005: Event log service started (often correlates to boot)
// 6006: Event log service stopped (clean shutdown)
// 6008: Unexpected shutdown
// 41:   Kernel-Power critical (unexpected power loss)
// 1:    Power-Troubleshooter (wake)
const POWER_EVENT_IDS = [6005, 6006, 6008, 41, 1];

function runPowershell(ps) {
  // Use EncodedCommand to avoid quoting/newline issues
  const b64 = Buffer.from(ps, 'utf16le').toString('base64');
  const cmd = `powershell -NoProfile -ExecutionPolicy Bypass -EncodedCommand ${b64}`;
  return new Promise((resolve, reject) => {
    exec(cmd, { maxBuffer: 10 * 1024 * 1024 }, (err, stdout, stderr) => {
      if (err) return reject(new Error(stderr || err.message));
      resolve(stdout);
    });
  });
}

async function fetchWindowsEvents(range, days = 365) {
  // If range provided, expect { from: 'YYYY-MM-DD', to: 'YYYY-MM-DD' }
  // If range.all === true, fetch all matching events without date limits
  let ps;
  if (range && range.all === true) {
    ps = `
    $ids = 6005,6006,6008,41,1;
    $filter = @{ LogName='System'; Id=$ids };
    $events = Get-WinEvent -FilterHashtable $filter |
      Sort-Object TimeCreated |
      Select-Object @{Name='TimeCreated';Expression={$_.TimeCreated.ToUniversalTime().ToString('o')}}, Id, ProviderName, LevelDisplayName, Message;
    $events | ConvertTo-Json -Depth 4
    `;
  } else if (range && range.from && range.to) {
    ps = `
    $from = Get-Date '${range.from} 00:00:00';
    $to = Get-Date '${range.to} 23:59:59.999';
    $ids = 6005,6006,6008,41,1;
    $filter = @{ LogName='System'; Id=$ids; StartTime=$from; EndTime=$to };
    $events = Get-WinEvent -FilterHashtable $filter |
      Sort-Object TimeCreated |
      Select-Object @{Name='TimeCreated';Expression={$_.TimeCreated.ToUniversalTime().ToString('o')}}, Id, ProviderName, LevelDisplayName, Message;
    $events | ConvertTo-Json -Depth 4
    `;
  } else {
    ps = `
    $start = (Get-Date).AddDays(-${Number(days)});
    $ids = 6005,6006,6008,41,1;
    $filter = @{ LogName='System'; Id=$ids; StartTime=$start };
    $events = Get-WinEvent -FilterHashtable $filter |
      Sort-Object TimeCreated |
      Select-Object @{Name='TimeCreated';Expression={$_.TimeCreated.ToUniversalTime().ToString('o')}}, Id, ProviderName, LevelDisplayName, Message;
    $events | ConvertTo-Json -Depth 4
    `;
  }
  const out = await runPowershell(ps);
  let parsed = [];
  try {
    parsed = JSON.parse(out);
  } catch {
    // Fallback: not valid JSON; return empty list gracefully
    parsed = [];
  }
  if (!parsed) parsed = [];
  if (!Array.isArray(parsed)) parsed = [parsed];
  return parsed.map((e) => {
    let iso = null;
    if (e && e.TimeCreated) {
      const dt = new Date(e.TimeCreated);
      if (!isNaN(dt.getTime())) {
        iso = dt.toISOString();
      }
    }
    return {
      time: iso,
      id: e.Id,
      provider: e.ProviderName,
      level: e.LevelDisplayName,
      message: e.Message,
    };
  }).filter((e) => e.time && POWER_EVENT_IDS.includes(Number(e.id)));
}

function summarizeDailyPower(events) {
  // Group by day (local date) and pick first and last events
  const byDay = new Map();
  events.forEach((e) => {
  if (!e || !e.time) { return; }
  const d = new Date(e.time);
  if (isNaN(d.getTime())) { return; }
    const key = d.toLocaleDateString('en-CA'); // YYYY-MM-DD
    if (!byDay.has(key)) byDay.set(key, []);
    byDay.get(key).push(e);
  });
  const rows = [];
  for (const [date, list] of byDay.entries()) {
  list.sort((a, b) => new Date(a.time) - new Date(b.time));
    const first = list[0];
    const last = list[list.length - 1];
    let status = 'Normal';
    if (list.some((e) => Number(e.id) === 6008 || Number(e.id) === 41)) status = 'Unexpected';
    if (list.some((e) => Number(e.id) === 6006)) status = 'Clean';
    rows.push({
      date,
      powerOn: first ? new Date(first.time).toLocaleTimeString() : '',
      powerOff: last ? new Date(last.time).toLocaleTimeString() : '',
      status,
      firstEvent: first,
      lastEvent: last,
    });
  }
  // Sort descending by date
  rows.sort((a, b) => new Date(b.date) - new Date(a.date));
  return rows;
}

module.exports = { fetchWindowsEvents, summarizeDailyPower };

// Get earliest matching event date (YYYY-MM-DD, local) for capping date pickers
async function getEarliestEventYmd() {
  const ps = `
  $ids = 6005,6006,6008,41,1;
  $filter = @{ LogName='System'; Id=$ids };
  $evt = Get-WinEvent -FilterHashtable $filter -Oldest -MaxEvents 1 | Select-Object TimeCreated;
  if ($evt) { $evt.TimeCreated.ToUniversalTime().ToString('o') } else { '' }
  `;
  try {
    const out = await runPowershell(ps);
    const iso = (out || '').trim();
    if (!iso) return '';
    const d = new Date(iso);
    if (isNaN(d.getTime())) return '';
    // Convert to local YYYY-MM-DD
    const ymd = d.toLocaleDateString('en-CA');
    return ymd;
  } catch {
    return '';
  }
}

module.exports.getEarliestEventYmd = getEarliestEventYmd;
