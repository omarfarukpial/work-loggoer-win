export {}; // ensure this is a module

declare global {
  interface Window {
    api?: {
    fetchLogs: (daysOrRange?: number | { from: string; to: string } | { all: true }) => Promise<any>;
  // Also supports: fetchLogs({ from: 'YYYY-MM-DD', to: 'YYYY-MM-DD' }) and fetchLogs({ all: true })
      exportCsv: (summary: any[], defaultPath?: string) => Promise<any>;
      onMenuAction: (cb: (action: string) => void) => () => void;
    };
  }
}
