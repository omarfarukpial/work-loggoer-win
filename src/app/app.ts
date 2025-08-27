import { Component, OnInit } from '@angular/core';
import { NavbarComponent } from './components/navbar.component';
import { HistoryTableComponent } from './components/history-table.component';
import { LogsService } from './services/logs.service';

@Component({
  selector: 'app-root',
  imports: [NavbarComponent, HistoryTableComponent],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App implements OnInit {
  protected title = 'boot-log-pial';
  constructor(public logs: LogsService) {}
  summary = () => this.logs.summary();
  resetVersion = 0;
  ngOnInit(){ this.logs.refresh({ all: true }); }
  onRefresh(){
    // Reload full history and reset filters
    this.logs.events.set([]);
    this.logs.summary.set([]);
    this.logs.refresh({ all: true });
    this.resetVersion++;
  }
  onExport(){ this.logs.exportCsv(); }
  onRange(range: { from: string; to: string }){ this.logs.applyLocalRange(range); }
}
