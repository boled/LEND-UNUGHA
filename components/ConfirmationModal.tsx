import React from 'react';
import Modal from './ui/Modal';
import { Button } from './ui/Button';

interface ConfirmationModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  message: string;
  isError?: boolean;
}

const ConfirmationModal: React.FC<ConfirmationModalProps> = ({ isOpen, onClose, onConfirm, title, message, isError = false }) => {
  return (
    <Modal isOpen={isOpen} onClose={onClose} title={title} className="max-w-md">
      <div className="space-y-6">
        <p className={`text-sm ${isError ? 'text-destructive' : 'text-muted-foreground'}`}>{message}</p>
        <div className="flex justify-end space-x-2">
          <Button variant="outline" onClick={onClose}>
            {isError ? 'Tutup' : 'Batal'}
          </Button>
          {!isError && (
             <Button variant="destructive" onClick={onConfirm}>
                Hapus
            </Button>
          )}
        </div>
      </div>
    </Modal>
  );
};

export default ConfirmationModal;
