import React from 'react';
import { Booking, BookingStatus } from '../types';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from './ui/Card';
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from './ui/Table';
import { Button } from './ui/Button';
import { Badge } from './ui/Badge';
import { formatDate } from '../lib/utils';
import { FileDown, FileText, CheckCircle, XCircle } from './icons';
import { exportToExcel, exportTableToPdf, exportBookingLetterToPdf } from '../lib/exportUtils';

interface AdminApprovalPageProps {
  bookings: Booking[];
  onUpdateStatus: (bookingId: string, status: BookingStatus) => void;
  loading: boolean;
}

const getStatusVariant = (status: BookingStatus): "success" | "warning" | "destructive" | "info" | "secondary" => {
    switch (status) {
      case BookingStatus.Approved: return 'success';
      case BookingStatus.Pending: return 'warning';
      case BookingStatus.Rejected: return 'destructive';
      case BookingStatus.Finished: return 'secondary';
      default: return 'secondary';
    }
};

const AdminApprovalPage: React.FC<AdminApprovalPageProps> = ({ bookings, onUpdateStatus, loading }) => {
  // Sort bookings to show pending ones first
  const sortedBookings = [...bookings].sort((a, b) => {
    if (a.status === BookingStatus.Pending && b.status !== BookingStatus.Pending) return -1;
    if (a.status !== BookingStatus.Pending && b.status === BookingStatus.Pending) return 1;
    return b.startDate.getTime() - a.startDate.getTime();
  });

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <div>
            <CardTitle>Persetujuan Peminjaman Aset</CardTitle>
            <CardDescription>
                Kelola permintaan peminjaman ruangan dan kendaraan.
            </CardDescription>
        </div>
        <div className="flex items-center space-x-2">
            <Button variant="outline" size="sm" onClick={() => exportToExcel(sortedBookings)}>
                <FileDown className="h-4 w-4 mr-2" />
                Export Excel
            </Button>
            <Button variant="outline" size="sm" onClick={() => exportTableToPdf(sortedBookings)}>
                <FileDown className="h-4 w-4 mr-2" />
                Export PDF
            </Button>
        </div>
      </CardHeader>
      <CardContent>
        {loading ? (
            <div className="text-center py-10">Memuat data...</div>
        ) : (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Aset</TableHead>
              <TableHead>Peminjam</TableHead>
              <TableHead>Tujuan</TableHead>
              <TableHead>Tanggal</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Aksi</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {sortedBookings.length > 0 ? (
              sortedBookings.map((booking) => (
                <TableRow key={booking.id}>
                  <TableCell>
                    <div className="font-medium">{booking.assetName}</div>
                    <div className="text-sm text-muted-foreground">{booking.assetType}</div>
                  </TableCell>
                  <TableCell>{booking.userName}</TableCell>
                  <TableCell className="max-w-xs truncate">{booking.purpose}</TableCell>
                  <TableCell>
                     {formatDate(booking.startDate)}
                     { booking.startDate.toDateString() !== booking.endDate.toDateString() && ` - ${formatDate(booking.endDate)}` }
                     <div className="text-xs text-muted-foreground">{booking.startTime} - {booking.endTime}</div>
                  </TableCell>
                  <TableCell>
                    <Badge variant={getStatusVariant(booking.status)}>
                      {booking.status}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right space-x-1">
                    {booking.status === BookingStatus.Pending && (
                        <>
                        <Button variant="ghost" size="icon" className="text-green-600 hover:text-green-700" onClick={() => onUpdateStatus(booking.id, BookingStatus.Approved)}>
                            <CheckCircle className="h-5 w-5" />
                        </Button>
                        <Button variant="ghost" size="icon" className="text-red-600 hover:text-red-700" onClick={() => onUpdateStatus(booking.id, BookingStatus.Rejected)}>
                            <XCircle className="h-5 w-5" />
                        </Button>
                        </>
                    )}
                    {booking.status === BookingStatus.Approved && (
                         <Button variant="ghost" size="icon" className="text-blue-600 hover:text-blue-700" onClick={() => exportBookingLetterToPdf(booking)}>
                            <FileText className="h-5 w-5" />
                        </Button>
                    )}
                  </TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={6} className="h-24 text-center">
                  Tidak ada data peminjaman untuk ditampilkan.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
        )}
      </CardContent>
    </Card>
  );
};

export default AdminApprovalPage;