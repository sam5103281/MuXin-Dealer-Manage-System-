export enum Zone {
  NORTH = '北部',
  CENTRAL = '中部',
  SOUTH = '南部',
  EAST = '東部'
}

export interface City {
  name: string;
  zone: Zone;
}

export interface Distributor {
  id: string;
  name: string;
  zone: Zone;
  contactPerson: string;
  phone: string;
  email: string;
}

export interface SalesRep {
  id: string;
  name: string;
  distributorId: string;
  phone: string;
  email?: string;
}

export type InstitutionStatus = '未進行' | '跟進中' | '銷售中';

export interface Institution {
  id: string;
  name: string;
  zone: Zone;
  city: string;
  address: string;
  // Type is now a string to accommodate both standard and detailed types dynamic switching
  type: string; 
  status: InstitutionStatus; 
  distributorId: string | null; 
  salesRepId: string | null; // New field for Sales Representative
  assignmentDate: string | null; 
  lastConfirmedDate: string | null;
  phone?: string; // Added phone field for built-in data
}

export interface ZoneStats {
  zone: Zone;
  distributorCount: number;
  institutionCount: number;
  coverageRate: number; 
}

export type UserRole = 'admin' | 'distributor';

export interface User {
  id: string;
  name: string;
  role: UserRole;
  distributorId?: string; 
}

export interface Account {
  id: string;
  username: string;
  password: string; 
  name: string; 
  role: UserRole;
  distributorId?: string; 
}

// New Interface for System Customization
export interface SystemSettings {
  title: string;
  subtitle: string;
}