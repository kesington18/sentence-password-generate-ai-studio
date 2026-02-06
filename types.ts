
export interface PasswordOptions {
  includeText: boolean;
  includeNumbers: boolean;
  includeSymbols: boolean;
  uppercase: boolean;
  maxLength: number;
}

export interface SecurityAudit {
  entropy: number; // 0-100
  unpredictability: number; // 0-100
  patternResistance: number; // 0-100
}

export interface PasswordResult {
  password: string;
  mnemonic: string;
  strength: 'weak' | 'medium' | 'strong' | 'legendary';
  explanation: string;
  audit?: SecurityAudit;
}

export interface SavedEntry extends PasswordResult {
  id: string;
  timestamp: number;
}

export type Theme = 'light' | 'dark';
