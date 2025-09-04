import React, { useState, useEffect } from 'react';
import Modal from './ui/Modal';
import { Button } from './ui/Button';
import { Input } from './ui/Input';
import { Label } from './ui/Label';
import { Vehicle } from '../types';
import { cn } from '../lib/utils';

interface VehicleFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (vehicleData: Omit<Vehicle, 'id'>) => void;
  vehicle: Vehicle | null;
}

const VehicleFormModal: React.FC<VehicleFormModalProps> = ({ isOpen, onClose, onSave, vehicle }) => {
  const [name, setName] = useState('');
  const [licensePlate, setLicensePlate] = useState('');
  const [vehicleType, setVehicleType] = useState<'Mobil' | 'Motor'>('Mobil');
  const [errors, setErrors] = useState<{ [key: string]: string }>({});

  useEffect(() => {
    if (vehicle) {
      setName(vehicle.name);
      setLicensePlate(vehicle.licensePlate);
      setVehicleType(vehicle.vehicleType);
    } else {
      // Reset form for new vehicle
      setName('');
      setLicensePlate('');
      setVehicleType('Mobil');
    }
    setErrors({}); // Clear errors when modal opens or vehicle changes
  }, [vehicle, isOpen]);

  const validate = (): boolean => {
    const newErrors: { [key: string]: string } = {};
    if (!name.trim()) newErrors.name = 'Nama kendaraan wajib diisi.';
    if (!licensePlate.trim()) {
        newErrors.licensePlate = 'Plat nomor wajib diisi.';
    } else if (!/^[A-Z0-9\s]+$/.test(licensePlate.trim())) {
        newErrors.licensePlate = 'Plat nomor hanya boleh berisi huruf, angka, dan spasi.';
    }
    if (!vehicleType) newErrors.vehicleType = 'Jenis kendaraan wajib dipilih.';
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) {
      return;
    }
    
    onSave({ name, licensePlate, vehicleType });
  };

  const handleLicensePlateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setLicensePlate(e.target.value.toUpperCase());
  }

  const vehicleTypes: Array<Vehicle['vehicleType']> = ['Mobil', 'Motor'];

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={vehicle ? 'Edit Kendaraan' : 'Tambah Kendaraan Baru'}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="name">Nama Kendaraan</Label>
          <Input id="name" value={name} onChange={(e) => setName(e.target.value)} placeholder="cth: Toyota Avanza" className={cn(errors.name && 'border-destructive')} />
          {errors.name && <p className="text-sm text-red-600 mt-1">{errors.name}</p>}
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
                <Label htmlFor="licensePlate">Plat Nomor</Label>
                <Input id="licensePlate" value={licensePlate} onChange={handleLicensePlateChange} placeholder="cth: R 1234 JB" className={cn(errors.licensePlate && 'border-destructive')} />
                {errors.licensePlate && <p className="text-sm text-red-600 mt-1">{errors.licensePlate}</p>}
            </div>
            <div className="space-y-2">
                <Label htmlFor="vehicleType">Jenis Kendaraan</Label>
                <select 
                    id="vehicleType" 
                    value={vehicleType}
                    onChange={(e) => setVehicleType(e.target.value as Vehicle['vehicleType'])}
                    className={cn(
                        'flex h-10 w-full items-center justify-between rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50',
                        errors.vehicleType && 'border-destructive'
                    )}
                >
                    {vehicleTypes.map(type => (
                        <option key={type} value={type}>{type}</option>
                    ))}
                </select>
                {errors.vehicleType && <p className="text-sm text-red-600 mt-1">{errors.vehicleType}</p>}
            </div>
        </div>
        
        <div className="flex justify-end space-x-2 pt-2">
          <Button type="button" variant="ghost" onClick={onClose}>Batal</Button>
          <Button type="submit">{vehicle ? 'Simpan Perubahan' : 'Buat Kendaraan'}</Button>
        </div>
      </form>
    </Modal>
  );
};

export default VehicleFormModal;