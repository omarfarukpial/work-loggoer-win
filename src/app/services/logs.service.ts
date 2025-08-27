import { Injectable, signal } from '@angular/core';

export interface PowerEvent {
  time: string;
  id: number;
  provider: string;
  level?: string;
  message?: string;
}

export interface PowerSummaryRow {
  date: string; // YYYY-MM-DD
  powerOn: string; // time string
  powerOff: string; // time string
  status: 'Normal' | 'Clean' | 'Unexpected';
  firstEvent?: PowerEvent;
  lastEvent?: PowerEvent;
}

declare global {
  interface Window {
    api?: {
  fetchLogs: (arg?: number | { from: string; to: string }) => Promise<{ events: PowerEvent[]; summary: PowerSummaryRow[]; earliest?: string }>;
      exportCsv: (summary: PowerSummaryRow[], defaultPath?: string) => Promise<{ path?: string; canceled?: boolean }>;
      onMenuAction: (cb: (action: string) => void) => () => void;
    };
  }
}

@Injectable({ providedIn: 'root' })
export class LogsService {
  events = signal<PowerEvent[]>([]);
  summary = signal<PowerSummaryRow[]>([]);
  loading = signal<boolean>(false);
  earliest = signal<string>('');
  todayStartIso = signal<string>('');
  private fullEvents: PowerEvent[] = [];
  private fullSummary: PowerSummaryRow[] = [];
  theme = signal<'light' | 'dark'>(
    window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
  );

  constructor() {
    // Auto-fetch is triggered by the root component on init
    // Listen to menu actions if available
    if (window.api?.onMenuAction) {
      window.api.onMenuAction((action) => {
        if (action === 'refresh') this.refresh();
        if (action === 'export') this.exportCsv();
        // settings could open a side panel in future
      });
    }
  }

  async refresh(daysOrRange: number | { from: string; to: string } | { all: true } = { all: true }) {
    if (!window.api?.fetchLogs) return;
    this.loading.set(true);
    try {
  const { events, summary, earliest } = await window.api.fetchLogs(daysOrRange as any);
      this.fullEvents = events || [];
      this.fullSummary = summary || [];
      this.events.set(this.fullEvents);
      this.summary.set(this.fullSummary);
  if (earliest) this.earliest.set(earliest);
  // derive today's start from fullSummary
  const todayYmd = new Date().toLocaleDateString('en-CA');
  const todayRow = (this.fullSummary || []).find(r => r.date === todayYmd);
  this.todayStartIso.set(todayRow?.firstEvent?.time || '');
    } finally {
      this.loading.set(false);
    }
  }

  applyLocalRange(range?: { from: string; to: string }){
    if (!range?.from || !range?.to) {
      // reset to full
      this.events.set(this.fullEvents);
      this.summary.set(this.fullSummary);
      return;
    }
    const fromMs = new Date(range.from).getTime();
    // include whole to-day end
    const toMs = new Date(range.to + 'T23:59:59.999').getTime();
    const inRange = (d: string) => {
      const ms = new Date(d).getTime();
      return isFinite(ms) && ms >= fromMs && ms <= toMs;
    };
    // Filter summary rows by date range
    const filteredSummary = (this.fullSummary || []).filter(r => inRange(r.date));
    this.summary.set(filteredSummary);
    // Optionally filter events too to match the summary window
    const filteredEvents = (this.fullEvents || []).filter(e => {
      const ms = new Date(e.time || '').getTime();
      return isFinite(ms) && ms >= fromMs && ms <= toMs;
    });
    this.events.set(filteredEvents);
  // Keep today's timer independent of filters; do not modify todayStartIso here
  }

  async exportCsv() {
    if (!window.api?.exportCsv) return;
    await window.api.exportCsv(this.summary());
  }
}
