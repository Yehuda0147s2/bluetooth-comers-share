export interface ComersAccount {
  user: string;
  pass: string;
  extra: string;
  valid?: boolean;
}

export interface LogEntry {
  id: string;
  message: string;
  timestamp: Date;
  type: 'info' | 'success' | 'error' | 'bluetooth';
}