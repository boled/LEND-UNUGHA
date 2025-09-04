
import React from 'react';
import { X } from '../icons';
import { Card, CardHeader, CardTitle, CardContent } from './Card';
import { cn } from '../../lib/utils';

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
  className?: string;
}

const Modal: React.FC<ModalProps> = ({ isOpen, onClose, title, children, className }) => {
  if (!isOpen) return null;

  return (
    <div 
      className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 backdrop-blur-sm"
      aria-labelledby="modal-title"
      role="dialog"
      aria-modal="true"
      onClick={onClose}
    >
      <div 
        className={cn("w-full max-w-lg", className)}
        onClick={(e) => e.stopPropagation()} // Prevent closing modal when clicking inside
      >
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle id="modal-title">{title}</CardTitle>
            <button
              onClick={onClose}
              className="p-1 rounded-full text-gray-400 hover:text-gray-600 hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-ring"
              aria-label="Tutup"
            >
              <X className="h-5 w-5" />
            </button>
          </CardHeader>
          <CardContent>
            {children}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default Modal;