import React, { useState, useEffect } from 'react';
import Modal from './ui/Modal';
import { Button } from './ui/Button';
import { Label } from './ui/Label';
import { Rule } from '../types';
import { cn } from '../lib/utils';

interface RuleFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (ruleData: Omit<Rule, 'id'>) => void;
  rule: Rule | null;
}

const RuleFormModal: React.FC<RuleFormModalProps> = ({ isOpen, onClose, onSave, rule }) => {
  const [description, setDescription] = useState('');
  const [errors, setErrors] = useState<{ [key: string]: string }>({});

  useEffect(() => {
    if (rule) {
      setDescription(rule.description);
    } else {
      setDescription('');
    }
    setErrors({});
  }, [rule, isOpen]);

  const validate = (): boolean => {
    const newErrors: { [key: string]: string } = {};
    if (!description.trim()) {
        newErrors.description = 'Deskripsi aturan wajib diisi.';
    } else if (description.trim().length < 10) {
        newErrors.description = 'Deskripsi aturan minimal 10 karakter.';
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) {
      return;
    }
    onSave({ description });
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={rule ? 'Edit Aturan' : 'Tambah Aturan Baru'}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="description">Deskripsi Aturan</Label>
          <textarea
            id="description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="cth: Peminjaman harus diajukan minimal 3 hari sebelum tanggal penggunaan."
            className={cn(
                "flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50",
                errors.description && 'border-destructive'
            )}
            rows={4}
          />
           {errors.description && <p className="text-sm text-red-600 mt-1">{errors.description}</p>}
        </div>

        <div className="flex justify-end space-x-2 pt-2">
          <Button type="button" variant="ghost" onClick={onClose}>Batal</Button>
          <Button type="submit">{rule ? 'Simpan Perubahan' : 'Buat Aturan'}</Button>
        </div>
      </form>
    </Modal>
  );
};

export default RuleFormModal;