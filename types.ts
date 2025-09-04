export enum AssetType {
  Room = 'Ruangan',
  Vehicle = 'Kendaraan',
}

export enum BookingStatus {
  Pending = 'Menunggu',
  Approved = 'Disetujui',
  Rejected = 'Ditolak',
  Finished = 'Selesai',
}

export interface User {
  id: string;
  name: string;
  email: string;
  phoneNumber: string;
  avatarUrl: string;
  role: 'Admin' | 'Mahasiswa' | 'Dosen';
  unitId: string;
  unitName?: string; // For display purposes
}

export interface Room {
  id: string;
  name: string;
  capacity: number;
  location: string;
}

export interface Vehicle {
  id: string;
  name: string;
  licensePlate: string;
  // FIX: Renamed `type` to `vehicleType` to avoid a name collision with the `type` property in the `Asset` discriminated union.
  vehicleType: 'Mobil' | 'Motor';
}

export type Asset = (Room & { type: AssetType.Room }) | (Vehicle & { type: AssetType.Vehicle });

export interface Booking {
  id: string;
  assetId: string;
  assetName: string;
  assetType: AssetType;
  userId: string;
  userName: string;
  userPhoneNumber?: string;
  startDate: Date;
  endDate: Date;
  startTime: string; // "HH:mm"
  endTime: string;   // "HH:mm"
  purpose: string;
  status: BookingStatus;
}

export interface Unit {
    id: string;
    name: string;
}

export interface Rule {
    id: string;
    description: string;
}

export interface DashboardStats {
    totalBookings: number;
    approvedBookings: number;
    pendingBookings: number;
}