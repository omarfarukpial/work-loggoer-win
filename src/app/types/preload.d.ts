export {}; // ensure this is a module

declare global {
  interface Window {
    api?: {
      fetchLogs: (days?: number) => Promise<any>;
  // Also supports: fetchLogs({ from: 'YYYY-MM-DD', to: 'YYYY-MM-DD' })
      exportCsv: (summary: any[], defaultPath?: string) => Promise<any>;
      onMenuAction: (cb: (action: string) => void) => () => void;
    };
  }
}
