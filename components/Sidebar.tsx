
import React from 'react';
import { cn } from '../lib/utils';
import { Building, Car, LayoutDashboard, ShieldCheck, Database, BookUser, Settings2, Users, CalendarIcon, Settings, MessageSquare } from './icons';
import { User } from '../types';

type View = 'dashboard' | 'rooms' | 'vehicles' | 'booking_calendar' | 'admin' | 'master_users' | 'master_rooms' | 'master_vehicles' | 'master_units' | 'master_rules' | 'settings_whatsapp';

interface SidebarProps {
  activeView: View;
  onNavigate: (view: View) => void;
  user: User | null;
}

const Sidebar: React.FC<SidebarProps> = ({ activeView, onNavigate, user }) => {
  const isAdmin = user?.role === 'Admin';

  return (
    <aside className="hidden md:flex md:flex-shrink-0">
      <div className="flex flex-col w-64">
        <div className="flex items-center h-16 flex-shrink-0 px-4 bg-primary text-primary-foreground">
          <Building className="h-8 w-8 mr-2" />
          <span className="font-semibold text-lg">UNUGHA LEND</span>
        </div>
        <div className="flex-1 flex flex-col overflow-y-auto border-r border-gray-200 bg-white">
          <nav className="flex-1 px-2 py-4 space-y-1">
            <NavItem 
              icon={<LayoutDashboard className="h-6 w-6"/>} 
              text="Dashboard" 
              active={activeView === 'dashboard'} 
              onClick={() => onNavigate('dashboard')} 
            />
            <NavItem 
              icon={<Building className="h-6 w-6"/>} 
              text="Peminjaman Ruangan" 
              active={activeView === 'rooms'} 
              onClick={() => onNavigate('rooms')}
            />
            <NavItem 
              icon={<Car className="h-6 w-6"/>} 
              text="Peminjaman Kendaraan" 
              active={activeView === 'vehicles'} 
              onClick={() => onNavigate('vehicles')}
            />
            <NavItem 
              icon={<CalendarIcon className="h-6 w-6"/>} 
              text="Booking Calendar" 
              active={activeView === 'booking_calendar'} 
              onClick={() => onNavigate('booking_calendar')}
            />

            {isAdmin && (
              <>
                <div className="pt-4 mt-4 space-y-1 border-t border-gray-200">
                    <p className="px-2 text-xs font-semibold text-gray-500 uppercase tracking-wider">Admin</p>
                    <NavItem 
                        icon={<ShieldCheck className="h-6 w-6"/>} 
                        text="Persetujuan Admin" 
                        active={activeView === 'admin'} 
                        onClick={() => onNavigate('admin')}
                    />
                </div>
                <div className="pt-4 mt-4 space-y-1 border-t border-gray-200">
                    <p className="px-2 text-xs font-semibold text-gray-500 uppercase tracking-wider flex items-center">
                        <Database className="h-4 w-4 mr-2" />
                        <span>Master Data</span>
                    </p>
                    <NavItem 
                        icon={<BookUser className="h-6 w-6"/>} 
                        text="Data Pengguna" 
                        active={activeView === 'master_users'} 
                        onClick={() => onNavigate('master_users')}
                    />
                    <NavItem 
                        icon={<Building className="h-6 w-6"/>} 
                        text="Data Ruangan" 
                        active={activeView === 'master_rooms'} 
                        onClick={() => onNavigate('master_rooms')}
                    />
                    <NavItem 
                        icon={<Car className="h-6 w-6"/>} 
                        text="Data Kendaraan" 
                        active={activeView === 'master_vehicles'} 
                        onClick={() => onNavigate('master_vehicles')}
                    />
                    <NavItem 
                        icon={<Users className="h-6 w-6"/>} 
                        text="Data Unit" 
                        active={activeView === 'master_units'} 
                        onClick={() => onNavigate('master_units')}
                    />
                    <NavItem 
                        icon={<Settings2 className="h-6 w-6"/>} 
                        text="Data Rule Base" 
                        active={activeView === 'master_rules'} 
                        onClick={() => onNavigate('master_rules')}
                    />
                </div>
                <div className="pt-4 mt-4 space-y-1 border-t border-gray-200">
                    <p className="px-2 text-xs font-semibold text-gray-500 uppercase tracking-wider flex items-center">
                        <Settings className="h-4 w-4 mr-2" />
                        <span>Pengaturan</span>
                    </p>
                    <NavItem 
                        icon={<MessageSquare className="h-6 w-6"/>} 
                        text="WhatsApp Gateway" 
                        active={activeView === 'settings_whatsapp'} 
                        onClick={() => onNavigate('settings_whatsapp')}
                    />
                </div>
              </>
            )}
          </nav>
        </div>
      </div>
    </aside>
  );
};

interface NavItemProps {
    icon: React.ReactNode;
    text: string;
    active?: boolean;
    onClick: () => void;
}

const NavItem: React.FC<NavItemProps> = ({ icon, text, active = false, onClick }) => {
    return (
        <button
        onClick={onClick}
        className={cn(
          'w-full text-left group flex items-center px-2 py-2 text-sm font-medium rounded-md',
          active
            ? 'bg-gray-200 text-gray-900'
            : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
        )}
      >
        <span className={cn('mr-3', active ? 'text-gray-500' : 'text-gray-400 group-hover:text-gray-500')}>
            {icon}
        </span>
        {text}
      </button>
    )
}

export default Sidebar;
