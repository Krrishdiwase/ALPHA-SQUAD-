export type Role = 'citizen' | 'government' | 'worker';

export type ComplaintStatus = 'Pending' | 'In Working' | 'Solved';

export type ComplaintPriority = 'Low' | 'Medium' | 'High';

export type ComplaintCategory =
  | 'Road Pothole'
  | 'Damaged Road'
  | 'Garbage Accumulation'
  | 'Broken Street Light'
  | 'Water Leakage'
  | 'Drainage Blockage'
  | 'Waterlogging'
  | 'Fallen Tree'
  | 'Damaged Traffic Sign'
  | 'Other';

export interface User {
  mobile: string;
  password: string;
  name: string;
  role: Role;
  designation?: string;
}

export interface Complaint {
  id: string;
  citizen: string; // mobile number
  citizenName?: string;
  category: string;
  area: string;
  description: string;
  latitude: number;
  longitude: number;
  image?: string;
  status: ComplaintStatus;
  priority: ComplaintPriority;
  reports: number; // Duplicate count
  workerPhoto?: string;
  workerLatitude?: number | null;
  workerLongitude?: number | null;
  createdAt: string;
  resolvedAt?: string;
}

export interface GPSLocation {
  lat: number | null;
  lng: number | null;
  address?: string;
}
