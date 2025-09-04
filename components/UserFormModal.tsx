import React, { useState, useEffect } from 'react';
import Modal from './ui/Modal';
import { Button } from './ui/Button';
import { Input } from './ui/Input';
import { Label } from './ui/Label';
import { User, Unit } from '../types';
import { cn } from '../lib/utils';

interface UserFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (userData: Omit<User, 'id' | 'avatarUrl' | 'unitName'>) => void;
  user: User | null;
  units: Unit[];
}

const UserFormModal: React.FC<UserFormModalProps> = ({ isOpen, onClose, onSave, user, units }) => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [role, setRole] = useState<'Admin' | 'Mahasiswa' | 'Dosen'>('Mahasiswa');
  const [unitId, setUnitId] = useState('');
  const [errors, setErrors] = useState<{ [key: string]: string }>({});

  useEffect(() => {
    if (user) {
      setName(user.name);
      setEmail(user.email);
      setPhoneNumber(user.phoneNumber);
      setRole(user.role);
      setUnitId(user.unitId);
    } else {
      // Reset form for new user
      setName('');
      setEmail('');
      setPhoneNumber('');
      setRole('Mahasiswa');
      setUnitId('');
    }
    setErrors({}); // Clear errors when modal opens or user changes
  }, [user, isOpen]);

  const validate = (): boolean => {
    const newErrors: { [key: string]: string } = {};
    if (!name.trim()) {
      newErrors.name = 'Nama lengkap wajib diisi.';
    } else if (name.trim().length < 3) {
      newErrors.name = 'Nama lengkap minimal 3 karakter.';
    }

    if (!email.trim()) {
      newErrors.email = 'Email wajib diisi.';
    } else if (!/\S+@\S+\.\S+/.test(email)) {
      newErrors.email = 'Format email tidak valid.';
    }

    if (!phoneNumber.trim()) {
        newErrors.phoneNumber = 'Nomor telepon wajib diisi.';
    } else if (!/^\d{10,15}$/.test(phoneNumber.trim())) {
        newErrors.phoneNumber = 'Format nomor telepon tidak valid (contoh: 6281234567890).';
    }


    if (!unitId) newErrors.unitId = 'Unit/Fakultas wajib dipilih.';
    if (!role) newErrors.role = 'Peran wajib dipilih.';
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) {
        return;
    }
    onSave({ name, email, phoneNumber, role, unitId });
  };

  const roles: Array<User['role']> = ['Admin', 'Dosen', 'Mahasiswa'];

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={user ? 'Edit Pengguna' : 'Tambah Pengguna Baru'}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="name">Nama Lengkap</Label>
          <Input id="name" value={name} onChange={(e) => setName(e.target.value)} placeholder="cth: Budi Santoso" className={cn(errors.name && 'border-destructive')} />
          {errors.name && <p className="text-sm text-red-600 mt-1">{errors.name}</p>}
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="cth: budi.s@unugha.ac.id" className={cn(errors.email && 'border-destructive')} />
                {errors.email && <p className="text-sm text-red-600 mt-1">{errors.email}</p>}
            </div>
            <div className="space-y-2">
                <Label htmlFor="phoneNumber">No. Telepon (Format: 62...)</Label>
                <Input id="phoneNumber" value={phoneNumber} onChange={(e) => setPhoneNumber(e.target.value)} placeholder="cth: 6281234567890" className={cn(errors.phoneNumber && 'border-destructive')} />
                {errors.phoneNumber && <p className="text-sm text-red-600 mt-1">{errors.phoneNumber}</p>}
            </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
                <Label htmlFor="unit">Unit/Fakultas</Label>
                <select 
                    id="unit" 
                    value={unitId}
                    onChange={(e) => setUnitId(e.target.value)}
                    className={cn(
                        'flex h-10 w-full items-center justify-between rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50',
                        errors.unitId && 'border-destructive'
                    )}
                >
                    <option value="" disabled>-- Pilih Unit --</option>
                    {units.map(unit => (
                        <option key={unit.id} value={unit.id}>{unit.name}</option>
                    ))}
                </select>
                {errors.unitId && <p className="text-sm text-red-600 mt-1">{errors.unitId}</p>}
            </div>
            <div className="space-y-2">
                <Label htmlFor="role">Peran</Label>
                 <select 
                    id="role" 
                    value={role}
                    onChange={(e) => setRole(e.target.value as User['role'])}
                    className={cn(
                        'flex h-10 w-full items-center justify-between rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50',
                         errors.role && 'border-destructive'
                    )}
                >
                    {roles.map(r => (
                        <option key={r} value={r}>{r}</option>
                    ))}
                </select>
                 {errors.role && <p className="text-sm text-red-600 mt-1">{errors.role}</p>}
            </div>
        </div>

        <div className="flex justify-end space-x-2 pt-2">
          <Button type="button" variant="ghost" onClick={onClose}>Batal</Button>
          <Button type="submit">{user ? 'Simpan Perubahan' : 'Buat Pengguna'}</Button>
        </div>
      </form>
    </Modal>
  );
};

export default UserFormModal;