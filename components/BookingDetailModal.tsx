import React from 'react';
import Modal from './ui/Modal';
import { Badge } from './ui/Badge';
import { Booking, BookingStatus } from '../types';
import { formatDate } from '../lib/utils';
import { Building, Car } from './icons';

interface BookingDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  booking: Booking | null;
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

const BookingDetailModal: React.FC<BookingDetailModalProps> = ({ isOpen, onClose, booking }) => {
  if (!isOpen || !booking) {
    return null;
  }

  const AssetIcon = booking.assetType === 'Ruangan' ? Building : Car;

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Detail Peminjaman">
      <div className="space-y-4">
        <div className="flex items-center p-4 bg-gray-50 rounded-lg">
          <AssetIcon className="h-8 w-8 mr-4 text-primary" />
          <div>
            <h3 className="text-lg font-bold text-gray-800">{booking.assetName}</h3>
            <p className="text-sm text-muted-foreground">{booking.assetType}</p>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-x-4 gap-y-2 text-sm">
          <p className="font-semibold text-gray-500 col-span-1">Peminjam</p>
          <p className="col-span-2">{booking.userName}</p>
          
          <p className="font-semibold text-gray-500 col-span-1">Waktu Mulai</p>
          <p className="col-span-2">{formatDate(booking.startDate)} - {booking.startTime}</p>

          <p className="font-semibold text-gray-500 col-span-1">Waktu Selesai</p>
          <p className="col-span-2">{formatDate(booking.endDate)} - {booking.endTime}</p>

          <p className="font-semibold text-gray-500 col-span-1">Status</p>
          <div className="col-span-2">
             <Badge variant={getStatusVariant(booking.status)}>{booking.status}</Badge>
          </div>
        </div>
        
        <div>
            <p className="font-semibold text-sm text-gray-500 mb-1">Tujuan</p>
            <p className="text-sm p-3 bg-gray-50 rounded-md border text-gray-700">{booking.purpose}</p>
        </div>

      </div>
    </Modal>
  );
};

export default BookingDetailModal;