export interface Branch {
  id: number;
  name: string;
  code: string;
  address: string;
  city: string;
  state: string;
  zipCode: string;
  country: string;
  phone: string;
  email: string;
  manager: string;
  timezone: string;
  isActive: boolean;
  isDefault: boolean;
  description?: string;
  sipSettings?: SipSettings;
}
export interface SipSettings {
  sipProxy: string;
  sipPort: number;
  username: string;
  password: string;
  registrationStatus: string;
  transport: string;
  codec: string;
  enabled: boolean;
}
