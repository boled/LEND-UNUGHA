
import React, { useState, useEffect } from 'react';
import Modal from './ui/Modal';
import { Button } from './ui/Button';
import { Input } from './ui/Input';
import { Label } from './ui/Label';
import { Asset, AssetType, Booking, User, BookingStatus } from '../types';
import { createBooking, getAssets } from '../services/api';
import { cn } from '../lib/utils';

interface BookingModalProps {
  isOpen: boolean;
  onClose: () => void;
  assetToBook?: Asset | null;
  onBookingCreated: () => void;
  bookings: Booking[];
  currentUser: User | null;
}

const BookingModal: React.FC<BookingModalProps> = ({ isOpen, onClose, assetToBook, onBookingCreated, bookings, currentUser }) => {
  const today = new Date().toISOString().split('T')[0];

  const [purpose, setPurpose] = useState('');
  const [startDate, setStartDate] = useState(today);
  const [endDate, setEndDate] = useState('');
  const [startTime, setStartTime] = useState('');
  const [endTime, setEndTime] = useState('');
  const [errors, setErrors] = useState<{ [key: string]: string }>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  // State for the general booking modal
  const [assets, setAssets] = useState<Asset[]>([]);
  const [selectedAssetId, setSelectedAssetId] = useState<string>('');

  useEffect(() => {
    // If a specific asset is passed, pre-select it
    if (assetToBook) {
      setSelectedAssetId(assetToBook.id);
    }
    // If modal is opened without a pre-selected asset, fetch all assets
    else if(isOpen) {
      const fetchAssets = async () => {
        const allAssets = await getAssets();
        setAssets(allAssets);
      }
      fetchAssets();
    }

    // Reset form when modal opens or asset changes
    setPurpose('');
    setStartDate(today);
    setEndDate('');
    setStartTime('');
    setEndTime('');
    setErrors({});
  }, [isOpen, assetToBook, today]);

  const validate = (): boolean => {
    const newErrors: { [key:string]: string } = {};
    if (!selectedAssetId) newErrors.asset = "Aset wajib dipilih.";
    if (!purpose.trim()) newErrors.purpose = "Tujuan peminjaman wajib diisi.";
    if (!startDate) newErrors.startDate = "Tanggal mulai wajib diisi.";
    if (!endDate) newErrors.endDate = "Tanggal selesai wajib diisi.";
    if (!startTime) newErrors.startTime = "Jam mulai wajib diisi.";
    if (!endTime) newErrors.endTime = "Jam selesai wajib diisi.";

    if (startDate && endDate && startTime && endTime && selectedAssetId) {
        const startDateTime = new Date(`${startDate}T${startTime}`);
        const endDateTime = new Date(`${endDate}T${endTime}`);

        if (startDateTime >= endDateTime) {
            newErrors.endTime = "Waktu selesai harus setelah waktu mulai.";
        } else {
            // Check for booking conflicts
            const isConflict = bookings.some(booking => {
                // Only consider active bookings (Pending or Approved)
                if (booking.assetId === selectedAssetId &&
                    (booking.status === BookingStatus.Pending || booking.status === BookingStatus.Approved)) {
                    
                    const existingStart = new Date(booking.startDate);
                    existingStart.setHours(parseInt(booking.startTime.split(':')[0]), parseInt(booking.startTime.split(':')[1]), 0, 0);

                    const existingEnd = new Date(booking.endDate);
                    existingEnd.setHours(parseInt(booking.endTime.split(':')[0]), parseInt(booking.endTime.split(':')[1]), 0, 0);

                    // Standard overlap check: (StartA < EndB) and (EndA > StartB)
                    return startDateTime < existingEnd && endDateTime > existingStart;
                }
                return false;
            });

            if (isConflict) {
                newErrors.form = "Jadwal bentrok! Aset ini sudah dipesan pada rentang waktu yang dipilih.";
            }
        }
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) {
      return;
    }
    
    setIsSubmitting(true);
    setErrors({});

    try {
        const allAssets = assetToBook ? [assetToBook, ...assets] : assets;
        const selectedAsset = allAssets.find(a => a.id === selectedAssetId);
        
        if (!selectedAsset || !currentUser) {
            throw new Error("Aset atau pengguna tidak ditemukan.");
        }
      
        const newBookingData = {
            assetId: selectedAsset.id,
            assetName: selectedAsset.name,
            assetType: selectedAsset.type,
            userId: currentUser.id,
            userName: currentUser.name,
            userPhoneNumber: currentUser.phoneNumber,
            startDate: new Date(startDate),
            endDate: new Date(endDate),
            startTime,
            endTime,
            purpose,
      };
      
      await createBooking(newBookingData);
      onBookingCreated();
      onClose();

    } catch (err) {
      setErrors({ form: 'Gagal membuat pemesanan. Silakan coba lagi.' });
      console.error(err);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={assetToBook ? `Pesan: ${assetToBook.name}` : 'Buat Peminjaman Baru'}>
      <form onSubmit={handleSubmit} className="space-y-4">
        {!assetToBook && (
            <div className="space-y-2">
                <Label htmlFor="asset">Pilih Aset</Label>
                <select 
                    id="asset" 
                    value={selectedAssetId}
                    onChange={(e) => setSelectedAssetId(e.target.value)}
                    className={cn(
                        'flex h-10 w-full items-center justify-between rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50',
                        errors.asset && 'border-destructive'
                    )}
                >
                    <option value="" disabled>-- Pilih Ruangan atau Kendaraan --</option>
                    {assets.map(asset => (
                        <option key={asset.id} value={asset.id}>{asset.name} ({asset.type})</option>
                    ))}
                </select>
                 {errors.asset && <p className="text-sm text-red-600 mt-1">{errors.asset}</p>}
            </div>
        )}
        <div className="space-y-2">
          <Label htmlFor="purpose">Tujuan Peminjaman</Label>
          <Input id="purpose" value={purpose} onChange={(e) => setPurpose(e.target.value)} placeholder="cth: Rapat Organisasi Mahasiswa" className={cn(errors.purpose && 'border-destructive')} />
          {errors.purpose && <p className="text-sm text-red-600 mt-1">{errors.purpose}</p>}
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="start-date">Tanggal Mulai</Label>
              <Input id="start-date" type="date" min={today} value={startDate} onChange={(e) => setStartDate(e.target.value)} className={cn(errors.startDate && 'border-destructive')} />
              {errors.startDate && <p className="text-sm text-red-600 mt-1">{errors.startDate}</p>}
            </div>
            <div className="space-y-2">
              <Label htmlFor="end-date">Tanggal Selesai</Label>
              <Input id="end-date" type="date" min={startDate || today} value={endDate} onChange={(e) => setEndDate(e.target.value)} className={cn(errors.endDate && 'border-destructive')} />
              {errors.endDate && <p className="text-sm text-red-600 mt-1">{errors.endDate}</p>}
            </div>
             <div className="space-y-2">
                <Label htmlFor="start-time">Jam Mulai</Label>
                <Input id="start-time" type="time" value={startTime} onChange={(e) => setStartTime(e.target.value)} className={cn(errors.startTime && 'border-destructive')} />
                {errors.startTime && <p className="text-sm text-red-600 mt-1">{errors.startTime}</p>}
            </div>
            <div className="space-y-2">
                <Label htmlFor="end-time">Jam Selesai</Label>
                <Input id="end-time" type="time" value={endTime} onChange={(e) => setEndTime(e.target.value)} className={cn(errors.endTime && 'border-destructive')} />
                {errors.endTime && <p className="text-sm text-red-600 mt-1">{errors.endTime}</p>}
            </div>
        </div>
        
        {errors.form && <p className="text-sm font-semibold text-center text-red-600 bg-red-100 p-3 rounded-md mt-2">{errors.form}</p>}

        <div className="flex justify-end space-x-2 pt-2">
            <Button type="button" variant="ghost" onClick={onClose}>Batal</Button>
            <Button type="submit" disabled={isSubmitting}>
                {isSubmitting ? 'Mengirim...' : 'Kirim Permintaan'}
            </Button>
        </div>
      </form>
    </Modal>
  );
};

export default BookingModal;
