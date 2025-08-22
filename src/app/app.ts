import { Component } from '@angular/core';
import { NavbarComponent } from './components/navbar.component';
import { HistoryTableComponent } from './components/history-table.component';
import { LogsService } from './services/logs.service';

@Component({
  selector: 'app-root',
  imports: [NavbarComponent, HistoryTableComponent],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {
  protected title = 'boot-log-pial';
  constructor(public logs: LogsService) {}
  summary = () => this.logs.summary();
  resetVersion = 0;
  onRefresh(){
    // Reset app state: clear summary/events and refetch default last 60 days
    this.logs.events.set([]);
    this.logs.summary.set([]);
    this.logs.refresh(60);
    this.resetVersion++;
  }
  onExport(){ this.logs.exportCsv(); }
  onRange(range: { from: string; to: string }){ this.logs.refresh(range); }
}
