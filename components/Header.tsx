
import React, { useState, useRef, useEffect } from 'react';
import { Button } from './ui/Button';
import { PlusCircle, ChevronDown } from './icons';
import { User } from '../types';

interface HeaderProps {
  user: User | null;
  onNewBookingClick: () => void;
  onLogout: () => void;
}

const Header: React.FC<HeaderProps> = ({ user, onNewBookingClick, onLogout }) => {
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Close dropdown when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsDropdownOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [dropdownRef]);


  return (
    <header className="w-full bg-white border-b border-gray-200">
      <div className="flex items-center justify-between h-16 px-4 sm:px-6 lg:px-8">
        <div>
          <h1 className="text-xl font-bold text-gray-800">Sistem Peminjaman UNUGHA</h1>
          <p className="text-sm text-gray-500">Selamat Datang, {user?.name || 'Pengguna'}</p>
        </div>
        <div className="flex items-center space-x-4">
          <Button onClick={onNewBookingClick}>
            <PlusCircle className="w-4 h-4 mr-2" />
            Buat Peminjaman
          </Button>
          <div className="relative" ref={dropdownRef}>
            <button 
                className="flex items-center space-x-2 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary rounded-full"
                onClick={() => setIsDropdownOpen(!isDropdownOpen)}
            >
              <img 
                className="h-10 w-10 rounded-full" 
                src={user?.avatarUrl || `https://i.pravatar.cc/150`} 
                alt="User Avatar" 
              />
              <div className="hidden sm:block text-left">
                  <p className="text-sm font-medium text-gray-700">{user?.name}</p>
                  <p className="text-xs text-gray-500">{user?.role}</p>
              </div>
              <ChevronDown className="h-5 w-5 text-gray-400" />
            </button>
            {isDropdownOpen && (
                 <div className="absolute right-0 mt-2 w-48 bg-white rounded-md shadow-lg py-1 ring-1 ring-black ring-opacity-5 z-20">
                    <button
                        onClick={onLogout}
                        className="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                    >
                        Logout
                    </button>
                </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
