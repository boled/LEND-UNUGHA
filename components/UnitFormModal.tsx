import React, { useState, useEffect } from 'react';
import Modal from './ui/Modal';
import { Button } from './ui/Button';
import { Input } from './ui/Input';
import { Label } from './ui/Label';
import { Unit } from '../types';
import { cn } from '../lib/utils';

interface UnitFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (unitData: Omit<Unit, 'id'>) => void;
  unit: Unit | null;
}

const UnitFormModal: React.FC<UnitFormModalProps> = ({ isOpen, onClose, onSave, unit }) => {
  const [name, setName] = useState('');
  const [errors, setErrors] = useState<{ [key: string]: string }>({});

  useEffect(() => {
    if (unit) {
      setName(unit.name);
    } else {
      // Reset form for new unit
      setName('');
    }
    setErrors({}); // Clear errors when modal opens or unit changes
  }, [unit, isOpen]);

  const validate = (): boolean => {
    const newErrors: { [key: string]: string } = {};
    if (!name.trim()) {
      newErrors.name = 'Nama unit wajib diisi.';
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) {
      return;
    }
    onSave({ name });
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={unit ? 'Edit Unit' : 'Tambah Unit Baru'}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="name">Nama Unit</Label>
          <Input id="name" value={name} onChange={(e) => setName(e.target.value)} placeholder="cth: Fakultas Teknik" className={cn(errors.name && 'border-destructive')} />
           {errors.name && <p className="text-sm text-red-600 mt-1">{errors.name}</p>}
        </div>

        <div className="flex justify-end space-x-2 pt-2">
          <Button type="button" variant="ghost" onClick={onClose}>Batal</Button>
          <Button type="submit">{unit ? 'Simpan Perubahan' : 'Buat Unit'}</Button>
        </div>
      </form>
    </Modal>
  );
};

export default UnitFormModal;