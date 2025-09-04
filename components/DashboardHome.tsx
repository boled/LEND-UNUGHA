import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/Card';
import { Building, Car, CalendarIcon } from './icons';
import BookingDataTable from './BookingDataTable';
import { Booking, DashboardStats } from '../types';

interface DashboardHomeProps {
    stats: DashboardStats;
    bookings: Booking[];
    loading: boolean;
}

const DashboardHome: React.FC<DashboardHomeProps> = ({ stats, bookings, loading }) => {
  
    return (
      <>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-6">
          <StatCard icon={<CalendarIcon className="h-6 w-6 text-blue-500" />} title="Total Peminjaman" value={stats.totalBookings.toString()} />
          <StatCard icon={<Building className="h-6 w-6 text-green-500" />} title="Disetujui" value={stats.approvedBookings.toString()} />
          <StatCard icon={<Car className="h-6 w-6 text-yellow-500" />} title="Menunggu Persetujuan" value={stats.pendingBookings.toString()} />
        </div>
        
        {loading ? (
           <div className="text-center py-10">Memuat data peminjaman...</div>
        ) : (
          <BookingDataTable bookings={bookings} />
        )}
      </>
    );
  };
  
interface StatCardProps {
    icon: React.ReactNode;
    title: string;
    value: string;
}

const StatCard: React.FC<StatCardProps> = ({ icon, title, value }) => {
    return (
        <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">{title}</CardTitle>
                {icon}
            </CardHeader>
            <CardContent>
                <div className="text-2xl font-bold">{value}</div>
            </CardContent>
        </Card>
    )
}

export default DashboardHome;