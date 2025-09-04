import React from 'react';
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from './ui/Table';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from './ui/Card';
import { Booking, BookingStatus } from '../types';
import { Badge } from './ui/Badge';
import { formatDate } from '../lib/utils';

interface BookingDataTableProps {
  bookings: Booking[];
}

const getStatusVariant = (status: BookingStatus): "success" | "warning" | "destructive" | "info" | "secondary" => {
  switch (status) {
    case BookingStatus.Approved:
      return 'success';
    case BookingStatus.Pending:
      return 'warning';
    case BookingStatus.Rejected:
      return 'destructive';
    case BookingStatus.Finished:
      return 'secondary';
    default:
      return 'secondary';
  }
};

const BookingDataTable: React.FC<BookingDataTableProps> = ({ bookings }) => {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Daftar Peminjaman Terbaru</CardTitle>
        <CardDescription>
          Berikut adalah daftar peminjaman ruangan dan kendaraan yang telah diajukan.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Aset</TableHead>
              <TableHead>Peminjam</TableHead>
              <TableHead>Tanggal Mulai</TableHead>
              <TableHead>Tanggal Selesai</TableHead>
              <TableHead className="text-right">Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {bookings.length > 0 ? (
              bookings.map((booking) => (
                <TableRow key={booking.id}>
                  <TableCell>
                    <div className="font-medium">{booking.assetName}</div>
                    <div className="text-sm text-muted-foreground">{booking.assetType}</div>
                  </TableCell>
                  <TableCell>{booking.userName}</TableCell>
                  <TableCell>{formatDate(booking.startDate)} <span className="text-muted-foreground text-xs">({booking.startTime})</span></TableCell>
                  <TableCell>{formatDate(booking.endDate)} <span className="text-muted-foreground text-xs">({booking.endTime})</span></TableCell>
                  <TableCell className="text-right">
                    <Badge variant={getStatusVariant(booking.status)}>
                      {booking.status}
                    </Badge>
                  </TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={5} className="h-24 text-center">
                  Tidak ada data peminjaman.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
};

export default BookingDataTable;