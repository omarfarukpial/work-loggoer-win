import { Component, EventEmitter, Input, Output, OnChanges, SimpleChanges, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { PowerSummaryRow } from '../services/logs.service';

@Component({
  selector: 'app-history-table',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
  <div class="today-card" *ngIf="todayStartMs > 0">
    <div class="today-clock" aria-label="Active time today">{{ formatDuration(todayActiveMs) }}</div>
    <div class="today-date">{{ todayLabel }}</div>
    <div class="today-on">
      <img class="on-icon" src="icons/power-on-new.svg" alt="On" />
      On at {{ formatTime(todayStartMs) }}
    </div>
  </div>

  <section class="panel">
    <div class="toolbar">
      <div class="range">
        <div class="date-wrap">
          <input #fromEl type="date" [(ngModel)]="from" [min]="minDate" [max]="maxDate" title="From date" />
          <button type="button" class="date-btn" aria-label="Open from date" (click)="openPicker(fromEl)">
            <img src="icons/calendar-orange.svg" alt=""/>
          </button>
        </div>
        <span>—</span>
        <div class="date-wrap">
          <input #toEl type="date" [(ngModel)]="to" [min]="minDate" [max]="maxDate" title="To date" />
          <button type="button" class="date-btn" aria-label="Open to date" (click)="openPicker(toEl)">
            <img src="icons/calendar-orange.svg" alt=""/>
          </button>
        </div>
        <button class="btn" (click)="applyRange()" [disabled]="!from || !to">Apply</button>
      </div>
      <div class="hint">Showing {{ rows.length }} days</div>
    </div>
    <div class="table-wrap">
      <table class="table">
        <thead>
          <tr>
            <th>Date</th>
            <th>Power On</th>
            <th>Power Off</th>
            <th>Work Time</th>
          </tr>
        </thead>
        <tbody>
          <tr *ngFor="let row of displayedRows(); trackBy: track">
            <td><img class="icon" src="icons/calendar-orange.svg" alt="Date"/> {{ formatDateLabel(row.date) }}</td>
            <td>
              <span class="chip on" title="First event of the day"><img class="icon" src="icons/power-on-new.svg" alt="Power on"/> {{ row.powerOn }}</span>
            </td>
            <td>
              <span class="chip off" title="Last event of the day"><img class="icon" src="icons/power-off-alt.svg" alt="Power off"/> {{ row.powerOff }}</span>
            </td>
            <td>
              <span class="status"><img class="icon" src="icons/clock-orange.svg" alt="Work time"/> {{ workTime(row) }}</span>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </section>
  `,
  styles: [`
  .today-card{display:flex;flex-direction:column;align-items:center;text-align:center;width:100%;margin:0 0 12px 0;padding:28px 24px;border-radius:18px;background:var(--panel);border:1px solid var(--border);box-shadow:0 6px 18px rgba(0,0,0,.06)}
  .today-clock{font-variant-numeric:tabular-nums;letter-spacing:1px;font-weight:800;font-size:clamp(36px,5vw,56px);line-height:1;color:#f59e0b}
  .today-date{margin-top:8px;font-weight:600;color:var(--text)}
  .today-on{margin-top:10px;display:flex;align-items:center;gap:6px;color:var(--text-weak);font-size:12px;padding:4px 10px;border-radius:999px;border:1px solid var(--border);background:var(--chip-bg)}
  .on-icon{width:14px;height:14px}
  .panel{border:1px solid var(--border);background:var(--panel);border-radius:14px;overflow:hidden;display:flex;flex-direction:column;flex:1 1 auto;min-height:0;max-height:100%}
  .toolbar{display:flex;align-items:center;justify-content:space-between;padding:12px;border-bottom:1px solid var(--border)}
  .range{display:flex;align-items:center;gap:6px}
  .range input{padding:6px 34px 6px 8px;border-radius:8px;border:1px solid var(--border);background:var(--input-bg);color:var(--text)}
  .date-wrap{position:relative; display:inline-block}
  .date-btn{position:absolute; right:8px; top:50%; transform:translateY(-50%); border:none; background:transparent; padding:0; cursor:pointer}
  .date-btn img{width:16px; height:16px; display:block}
  /* Hide native icon to avoid double visuals but keep input functional */
  .range input[type="date"]::-webkit-calendar-picker-indicator{ opacity: 0; }
  .btn{padding:8px 10px;border-radius:10px;border:1px solid var(--border);background:var(--button-bg);color:var(--text);cursor:pointer}
  /* Fit the viewport: header (~56px) + page padding (~32px) + today card (~varies) handled by flex; keep table internal scroll */
  .table-wrap{overflow:auto;flex:1 1 auto;min-height:200px;max-height:100%}
  :host{display:flex;flex-direction:column;min-height:0}
  table{width:100%;border-collapse:collapse}
  thead th{position:sticky;top:0;background:var(--panel);color:var(--text-weak);font-weight:600;padding:12px;border-bottom:1px solid var(--border);text-align:left}
  tbody td{padding:12px;border-bottom:1px solid var(--border)}
  tbody tr:hover{background:var(--hover)}
  .icon{width:12px;height:12px;display:inline-block;vertical-align:middle;margin-right:6px}
  .chip{display:inline-flex;align-items:center;gap:6px;padding:4px 8px;border-radius:999px;border:1px solid var(--border);background:var(--chip-bg)}
  .chip .icon{width:12px;height:12px}
  .chip.on{--chip-color: #16a34a}
  .chip.off{--chip-color: #f59e0b}
  .status{padding:4px 8px;border-radius:8px;border:1px solid var(--border)}
  /* Table-only scrollbar styling (overrides global) */
  .table-wrap{scrollbar-width: thin; scrollbar-color: rgba(245,158,11,0.7) transparent}
  .table-wrap::-webkit-scrollbar{width:8px;height:8px}
  .table-wrap::-webkit-scrollbar-track{background:transparent;border-radius:9999px}
  .table-wrap::-webkit-scrollbar-thumb{background-color:rgba(245,158,11,0.85);border-radius:9999px;border:2px solid transparent;background-clip:padding-box}
  .table-wrap::-webkit-scrollbar-thumb:hover{background-color:rgba(245,158,11,1)}
  `]
})
export class HistoryTableComponent implements OnChanges, OnDestroy {
  rows: PowerSummaryRow[] = [];
  @Input() set rowsInput(value: PowerSummaryRow[]){ this.rows = Array.isArray(value) ? value : []; }
  @Input() earliest: string | undefined;
  @Input() todayStartIso?: string;
  @Output() range = new EventEmitter<{ from: string; to: string }>();
  @Input() resetVersion = 0; // bump to reset date range to defaults
  from = '';
  to = '';
  minDate = '';
  maxDate = '';
  readonly today = new Date().toLocaleDateString('en-CA');
  private boundsInitialized = false;
  private intervalId: any;
  todayStartMs = 0;
  nowMs = Date.now();

  get todayActiveMs(){
    if (!this.todayStartMs) return 0;
    const ms = Math.max(0, this.nowMs - this.todayStartMs);
    return isFinite(ms) ? ms : 0;
  }

  get todayLabel(){
    try {
      const d = new Date(this.today);
      return d.toLocaleDateString(undefined, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
    } catch {
      return this.today;
    }
  }

  track = (_: number, r: PowerSummaryRow) => r.date;
  applyRange(){ if (this.from && this.to) this.range.emit({ from: this.from, to: this.to }); }
  autoApply(){ if (this.from && this.to) { this.applyRange(); } }
  openPicker(el: HTMLInputElement){
    try {
      // @ts-ignore - showPicker is supported in Chromium-based browsers
      if (typeof (el as any).showPicker === 'function') { (el as any).showPicker(); return; }
    } catch {}
    el.focus();
  }
  workTime(r: PowerSummaryRow){
    if (!r?.firstEvent?.time || !r?.lastEvent?.time) return '';
    const start = new Date(r.firstEvent.time).getTime();
    const end = new Date(r.lastEvent.time).getTime();
    if (!isFinite(start) || !isFinite(end) || end <= start) return '';
    const ms = end - start;
    const hrs = Math.floor(ms / 3600000);
    const mins = Math.floor((ms % 3600000) / 60000);
    return `${hrs}h ${mins}m`;
  }
  displayedRows(){
    return (this.rows || []).filter(r => r.date !== this.today);
  }

  // When rows first arrive, set fixed bounds: [earliest log date, yesterday]
  ngOnChanges(changes: SimpleChanges){
    if (changes['resetVersion'] && !changes['resetVersion'].firstChange) {
      // Reset to defaults (min..max) without altering bounds
      if (this.minDate) this.from = this.minDate;
      if (this.maxDate) this.to = this.maxDate;
    }
    if (!this.rows || this.rows.length === 0) return;
    if (!this.boundsInitialized) {
      const sorted = [...this.rows].sort((a,b) => new Date(a.date).getTime() - new Date(b.date).getTime());
      const earliest = sorted[0]?.date;
      // yesterday in local time
      const d = new Date();
      d.setDate(d.getDate() - 1);
      const yesterday = d.toLocaleDateString('en-CA');
  // Cap at earliest known log date if provided by backend
  this.minDate = this.earliest || '';
      this.maxDate = yesterday;
      // Keep current default range aligned to what we have, but allow user to go older
      if (!this.from) this.from = earliest || '';
      if (!this.to) this.to = this.maxDate;
      this.boundsInitialized = true;
    }

    // Setup today's start from firstEvent
  // Use provided todayStartIso if available (from full dataset),
  // otherwise fallback to the filtered rows.
  const todayRow = (this.rows || []).find(r => r.date === this.today);
  const startIso = this.todayStartIso || todayRow?.firstEvent?.time || '';
    const start = startIso ? new Date(startIso).getTime() : NaN;
    this.todayStartMs = isFinite(start) && start > 0 ? start : 0;
    this.startTimer();
  }

  ngOnDestroy(){ this.stopTimer(); }

  private startTimer(){
    this.stopTimer();
    if (!this.todayStartMs) return;
    this.nowMs = Date.now();
    this.intervalId = setInterval(() => { this.nowMs = Date.now(); }, 1000);
  }
  private stopTimer(){ if (this.intervalId) { clearInterval(this.intervalId); this.intervalId = null; } }

  formatDuration(ms: number){
    const total = Math.max(0, Math.floor(ms / 1000));
    const h = Math.floor(total / 3600);
    const m = Math.floor((total % 3600) / 60);
    const s = total % 60;
    const pad = (n: number) => n.toString().padStart(2, '0');
    return `${pad(h)}:${pad(m)}:${pad(s)}`;
  }

  formatTime(ms: number){
    if (!isFinite(ms) || ms <= 0) return '';
    try {
      return new Date(ms).toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    } catch {
      return '';
    }
  }

  private ymdToLocal(d: string){
    const [y,m,day] = (d||'').split('-').map(Number);
    if (!y || !m || !day) return new Date(NaN);
    return new Date(y, (m||1)-1, day||1);
  }
  formatDateLabel(d: string){
    const dt = this.ymdToLocal(d);
    if (isNaN(dt.getTime())) return d;
  const wk = dt.toLocaleDateString(undefined, { weekday: 'long' });
  return `${d} [${wk}]`;
  }
}
