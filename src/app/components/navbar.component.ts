import { Component, EventEmitter, Output, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [FormsModule],
  template: `
  <header class="nav">
    <div class="brand">
      <span class="logo">⚡</span>
      <h1>Work Log</h1>
    </div>
  <div class="credit">© Omar Faruk Pial</div>
    <div class="actions">
      <button class="btn" title="Reset all" (click)="refresh.emit()">
        <span class="icon">↺</span>
        <span class="label">Reset</span>
      </button>
      <button class="btn" title="Export CSV" (click)="export.emit()">
        <span class="icon">⬇</span>
        <span class="label">Export</span>
      </button>
      <button class="btn theme" [title]="theme() === 'dark' ? 'Switch to light' : 'Switch to dark'" (click)="toggleTheme()">
        <span class="icon">{{ theme() === 'dark' ? '🌙' : '☀' }}</span>
      </button>
    </div>
  </header>
  `,
  styles: [`
  .nav{position:sticky;top:0;display:grid;grid-template-columns:1fr auto 1fr;align-items:center;padding:12px 20px;background:var(--bg);backdrop-filter:blur(8px);border-bottom:1px solid var(--border);z-index:10}
  .brand{display:flex;align-items:center;gap:10px}
  .brand .logo{font-size:22px}
  .brand h1{font-size:18px;margin:0;color:var(--text-strong)}
  .credit{justify-self:center;color:var(--text-weak);opacity:.7}
  .actions{display:flex;gap:8px;justify-self:end}
  .btn{display:inline-flex;align-items:center;gap:8px;padding:8px 12px;border:1px solid var(--border);border-radius:10px;background:var(--button-bg);color:var(--text);cursor:pointer;transition:transform .1s ease, background .2s}
  .btn:hover{transform:translateY(-1px);background:var(--button-bg-hover)}
  .btn:active{transform:translateY(0)}
  .btn.theme{width:40px;justify-content:center;padding:8px}
  `]
})
export class NavbarComponent {
  @Output() refresh = new EventEmitter<void>();
  @Output() export = new EventEmitter<void>();
  @Output() range = new EventEmitter<{ from: string; to: string }>();

  theme = signal<'light'|'dark'>('dark');

  ngOnInit(){
    // Default to dark mode on first load
    this.theme.set('dark');
    document.documentElement.dataset['theme'] = this.theme();
  }
  toggleTheme(){
    this.theme.set(this.theme()==='dark'?'light':'dark');
  document.documentElement.dataset['theme'] = this.theme();
  }
  // Date range controls moved to the table component
}
