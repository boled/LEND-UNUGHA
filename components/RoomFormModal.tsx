import React, { useState, useEffect } from 'react';
import Modal from './ui/Modal';
import { Button } from './ui/Button';
import { Input } from './ui/Input';
import { Label } from './ui/Label';
import { Room } from '../types';
import { cn } from '../lib/utils';

interface RoomFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (roomData: Omit<Room, 'id'>) => void;
  room: Room | null;
}

const RoomFormModal: React.FC<RoomFormModalProps> = ({ isOpen, onClose, onSave, room }) => {
  const [name, setName] = useState('');
  const [location, setLocation] = useState('');
  const [capacity, setCapacity] = useState('');
  const [errors, setErrors] = useState<{ [key: string]: string }>({});

  useEffect(() => {
    if (room) {
      setName(room.name);
      setLocation(room.location);
      setCapacity(String(room.capacity));
    } else {
      // Reset form for new room
      setName('');
      setLocation('');
      setCapacity('');
    }
    setErrors({}); // Clear errors when modal opens or room changes
  }, [room, isOpen]);

  const validate = (): boolean => {
    const newErrors: { [key: string]: string } = {};
    if (!name.trim()) newErrors.name = 'Nama ruangan wajib diisi.';
    if (!location.trim()) newErrors.location = 'Lokasi wajib diisi.';

    if (!capacity.trim()) {
        newErrors.capacity = 'Kapasitas wajib diisi.';
    } else {
        const capacityNum = parseInt(capacity, 10);
        if (isNaN(capacityNum) || capacityNum <= 0) {
            newErrors.capacity = 'Kapasitas harus berupa angka positif.';
        }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) {
        return;
    }
    
    onSave({ name, location, capacity: parseInt(capacity, 10) });
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={room ? 'Edit Ruangan' : 'Tambah Ruangan Baru'}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="name">Nama Ruangan</Label>
          <Input id="name" value={name} onChange={(e) => setName(e.target.value)} placeholder="cth: Aula Al-Ghazali" className={cn(errors.name && 'border-destructive')} />
          {errors.name && <p className="text-sm text-red-600 mt-1">{errors.name}</p>}
        </div>
        <div className="space-y-2">
          <Label htmlFor="location">Lokasi</Label>
          <Input id="location" value={location} onChange={(e) => setLocation(e.target.value)} placeholder="cth: Gedung A, Lt. 3" className={cn(errors.location && 'border-destructive')} />
          {errors.location && <p className="text-sm text-red-600 mt-1">{errors.location}</p>}
        </div>
        <div className="space-y-2">
            <Label htmlFor="capacity">Kapasitas (Orang)</Label>
            <Input id="capacity" type="number" value={capacity} onChange={(e) => setCapacity(e.target.value)} placeholder="cth: 200" className={cn(errors.capacity && 'border-destructive')} />
            {errors.capacity && <p className="text-sm text-red-600 mt-1">{errors.capacity}</p>}
        </div>

        <div className="flex justify-end space-x-2 pt-2">
          <Button type="button" variant="ghost" onClick={onClose}>Batal</Button>
          <Button type="submit">{room ? 'Simpan Perubahan' : 'Buat Ruangan'}</Button>
        </div>
      </form>
    </Modal>
  );
};

export default RoomFormModal;