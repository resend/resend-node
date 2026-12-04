export interface Automation {
  id: string;
  name: string;
  status: AutomationStatus | 'draining';
  created_at: string;
  updated_at: string | null;
}

export type AutomationStatus = 'enabled' | 'disabled';
