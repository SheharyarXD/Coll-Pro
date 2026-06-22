export interface Client {
  id: number;
  clientName: string;
  clientCode: string;
  clientIndustry: string;
  clientContactPerson: string;
  clientContactEmail: string;
  clientContactPhone: string;
  clientActive: boolean;
  createdDate: string;
  lastModified: string;
  description?: string;
  address?: string;
  city?: string;
  state?: string;
  zipCode?: string;
  country?: string;
  userId: number | null;
}

export const defaultClientData = {
  id: 0,
  clientName: '',
  clientCode: '',
  clientIndustry: '',
  clientContactPerson: '',
  clientContactEmail: '',
  clientContactPhone: '',
  clientActive: false,
  createdDate: '',
  lastModified: '',
  description: '',
  address: '',
  city: '',
  state: '',
  zipCode: '',
  country: '',
  userId: null
};