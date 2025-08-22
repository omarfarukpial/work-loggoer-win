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
  status: 'Normal' | 'Clean' | 'Unexpected' | string;
  firstEvent?: PowerEvent;
  lastEvent?: PowerEvent;
}

declare global {
  interface Window {
    api?: {
  fetchLogs: (arg?: number | { from: string; to: string }) => Promise<{ events: PowerEvent[]; summary: PowerSummaryRow[] }>;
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
  theme = signal<'light' | 'dark'>(
    (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light') as 'light' | 'dark'
  );

  constructor() {
    // Auto-fetch on startup
    this.refresh();

    // Listen to menu actions if available
    if (window.api?.onMenuAction) {
      window.api.onMenuAction((action) => {
        if (action === 'refresh') this.refresh();
        if (action === 'export') this.exportCsv();
        // settings could open a side panel in future
      });
    }
  }

  async refresh(daysOrRange: number | { from: string; to: string } = 60) {
    if (!window.api?.fetchLogs) return;
    this.loading.set(true);
    try {
      const { events, summary } = await window.api.fetchLogs(daysOrRange as any);
      this.events.set(events || []);
      this.summary.set(summary || []);
    } finally {
      this.loading.set(false);
    }
  }

  async exportCsv() {
    if (!window.api?.exportCsv) return;
    await window.api.exportCsv(this.summary());
  }
}
