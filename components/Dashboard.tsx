
import React, { useState, useEffect, useCallback } from 'react';
import Sidebar from './Sidebar';
import Header from './Header';
import { Booking, Asset, BookingStatus, DashboardStats, User } from '../types';
import { getBookings, updateBookingStatus, getDashboardStats } from '../services/api';
import DashboardHome from './DashboardHome';
import RoomListPage from './RoomListPage';
import VehicleListPage from './VehicleListPage';
import BookingModal from './BookingModal';
import AdminApprovalPage from './AdminApprovalPage';
import UserManagementPage from './UserManagementPage';
import RoomManagementPage from './RoomManagementPage';
import VehicleManagementPage from './VehicleManagementPage';
import UnitManagementPage from './UnitManagementPage';
import RuleManagementPage from './RuleManagementPage';
import BookingCalendarPage from './BookingCalendarPage';
import WhatsappSettingsPage from './WhatsappSettingsPage';
import { useAuth } from '../contexts/AuthContext';

type View = 'dashboard' | 'rooms' | 'vehicles' | 'booking_calendar' | 'admin' | 'master_users' | 'master_rooms' | 'master_vehicles' | 'master_units' | 'master_rules' | 'settings_whatsapp';

const Dashboard: React.FC = () => {
  const { user, logout } = useAuth();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [stats, setStats] = useState<DashboardStats>({ totalBookings: 0, approvedBookings: 0, pendingBookings: 0 });
  const [loading, setLoading] = useState<boolean>(true);
  const [activeView, setActiveView] = useState<View>('dashboard');

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [assetToBook, setAssetToBook] = useState<Asset | null>(null);

  const fetchDashboardData = useCallback(async () => {
    try {
      setLoading(true);
      const [bookingsData, statsData] = await Promise.all([
          getBookings(),
          getDashboardStats()
      ]);
      setBookings(bookingsData);
      setStats(statsData);
    } catch (error) {
      console.error("Failed to fetch dashboard data:", error);
      // If unauthorized, logout
      if ((error as Error).message.includes('401')) {
          logout();
      }
    } finally {
      setLoading(false);
    }
  }, [logout]);

  useEffect(() => {
    fetchDashboardData();
  }, [fetchDashboardData]);
  
  // Navigate away from admin pages if user is not an admin
  useEffect(() => {
    const isAdminView = ['admin', 'master_users', 'master_rooms', 'master_vehicles', 'master_units', 'master_rules', 'settings_whatsapp'].includes(activeView);
    if (user?.role !== 'Admin' && isAdminView) {
        setActiveView('dashboard');
    }
  }, [activeView, user]);


  const handleOpenModal = (asset?: Asset) => {
    setAssetToBook(asset || null);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setAssetToBook(null);
  };

  const handleBookingCreated = async () => {
    // Refetch all data to ensure everything is in sync
    await fetchDashboardData();
  };
  

  const handleUpdateBookingStatus = async (bookingId: string, status: BookingStatus) => {
    try {
        await updateBookingStatus(bookingId, status);
        // Refetch all data for simplicity and consistency
        await fetchDashboardData();
    } catch (error) {
        console.error("Failed to update booking status:", error);
    }
  };

  const renderContent = () => {
    switch (activeView) {
      case 'dashboard':
        return <DashboardHome stats={stats} bookings={bookings} loading={loading} />;
      case 'rooms':
        return <RoomListPage onBook={handleOpenModal} />;
      case 'vehicles':
        return <VehicleListPage onBook={handleOpenModal} />;
      case 'booking_calendar':
        return <BookingCalendarPage bookings={bookings} loading={loading} />;
      case 'admin':
        return user?.role === 'Admin' ? <AdminApprovalPage bookings={bookings} onUpdateStatus={handleUpdateBookingStatus} loading={loading} /> : null;
      case 'master_users':
        return user?.role === 'Admin' ? <UserManagementPage /> : null;
      case 'master_rooms':
        return user?.role === 'Admin' ? <RoomManagementPage /> : null;
      case 'master_vehicles':
        return user?.role === 'Admin' ? <VehicleManagementPage /> : null;
      case 'master_units':
        return user?.role === 'Admin' ? <UnitManagementPage /> : null;
      case 'master_rules':
        return user?.role === 'Admin' ? <RuleManagementPage /> : null;
      case 'settings_whatsapp':
        return user?.role === 'Admin' ? <WhatsappSettingsPage /> : null;
      default:
        return <DashboardHome stats={stats} bookings={bookings} loading={loading} />;
    }
  }

  return (
    <>
      <div className="flex h-screen bg-gray-100">
        <Sidebar activeView={activeView} onNavigate={setActiveView} user={user} />
        <div className="flex-1 flex flex-col overflow-hidden">
          <Header user={user} onNewBookingClick={() => handleOpenModal()} onLogout={logout} />
          <main className="flex-1 overflow-x-hidden overflow-y-auto bg-gray-100 p-4 sm:p-6 lg:p-8">
            {renderContent()}
          </main>
        </div>
      </div>
      <BookingModal 
        isOpen={isModalOpen} 
        onClose={handleCloseModal} 
        assetToBook={assetToBook}
        onBookingCreated={handleBookingCreated}
        bookings={bookings}
        currentUser={user}
      />
    </>
  );
};

export default Dashboard;
