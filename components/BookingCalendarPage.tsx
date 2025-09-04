import React, { useState, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/Card';
import { Button } from './ui/Button';
import { Booking, BookingStatus, AssetType } from '../types';
import { cn } from '../lib/utils';
import BookingDetailModal from './BookingDetailModal';

interface BookingCalendarPageProps {
  bookings: Booking[];
  loading: boolean;
}

type CalendarView = 'month' | 'week' | 'day';

// Helper functions for date manipulation
const getStartOfWeek = (date: Date) => {
    const d = new Date(date);
    d.setHours(0, 0, 0, 0);
    const day = d.getDay(); // 0 = Sunday, 1 = Monday, etc.
    const diff = d.getDate() - day;
    return new Date(d.setDate(diff));
};

const addDays = (date: Date, days: number) => {
    const result = new Date(date);
    result.setDate(result.getDate() + days);
    return result;
};

const isSameDay = (d1: Date, d2: Date) => {
    return d1.getFullYear() === d2.getFullYear() &&
           d1.getMonth() === d2.getMonth() &&
           d1.getDate() === d2.getDate();
};


const BookingCalendarPage: React.FC<BookingCalendarPageProps> = ({ bookings, loading }) => {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [view, setView] = useState<CalendarView>('month');
  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [assetTypeFilter, setAssetTypeFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  
  const filteredBookings = useMemo(() => {
    return bookings.filter(booking => {
      const assetTypeMatch = assetTypeFilter === 'all' || booking.assetType === assetTypeFilter;
      const statusMatch = statusFilter === 'all' || booking.status === statusFilter;
      return assetTypeMatch && statusMatch;
    });
  }, [bookings, assetTypeFilter, statusFilter]);

  const handleOpenDetailModal = (booking: Booking) => {
    setSelectedBooking(booking);
    setIsDetailModalOpen(true);
  };

  const handleCloseDetailModal = () => {
    setSelectedBooking(null);
    setIsDetailModalOpen(false);
  };

  const handleDateNavigation = (direction: 'prev' | 'next' | 'today') => {
    if (direction === 'today') {
        setCurrentDate(new Date());
        return;
    }
    
    const modifier = direction === 'prev' ? -1 : 1;
    let newDate = new Date(currentDate);

    switch (view) {
        case 'month':
            newDate.setMonth(newDate.getMonth() + modifier, 1); // Set to day 1 to avoid month skipping issues
            break;
        case 'week':
            newDate.setDate(newDate.getDate() + (7 * modifier));
            break;
        case 'day':
            newDate.setDate(newDate.getDate() + modifier);
            break;
    }
    setCurrentDate(newDate);
  };

  const calendarTitle = useMemo(() => {
    const startOfWeek = getStartOfWeek(currentDate);
    const endOfWeek = addDays(startOfWeek, 6);
    const startMonth = startOfWeek.toLocaleString('id-ID', { month: 'short' });
    const endMonth = endOfWeek.toLocaleString('id-ID', { month: 'short' });

    switch (view) {
        case 'month':
            return currentDate.toLocaleString('id-ID', { month: 'long', year: 'numeric' });
        case 'week':
            if (startMonth === endMonth) {
                return `${startMonth} ${startOfWeek.getDate()} - ${endOfWeek.getDate()}, ${endOfWeek.getFullYear()}`;
            } else {
                return `${startMonth} ${startOfWeek.getDate()} - ${endMonth} ${endOfWeek.getDate()}, ${endOfWeek.getFullYear()}`;
            }
        case 'day':
            return currentDate.toLocaleDateString('id-ID', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
    }
  }, [currentDate, view]);

  const getStatusColor = (status: BookingStatus) => {
    switch (status) {
        case BookingStatus.Approved: return 'bg-green-100 text-green-800 border-green-200';
        case BookingStatus.Pending: return 'bg-yellow-100 text-yellow-800 border-yellow-200';
        case BookingStatus.Rejected: return 'bg-red-100 text-red-800 border-red-200';
        case BookingStatus.Finished: return 'bg-gray-100 text-gray-800 border-gray-200';
        default: return 'bg-gray-50';
    }
  }
  
  const renderMonthView = () => {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();

    const firstDayOfMonth = new Date(year, month, 1);
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    
    const dayOfWeekIndex = firstDayOfMonth.getDay(); // 0 for Sunday

    const grid = [];
    
    // Previous month's days
    const prevMonthDays = new Date(year, month, 0).getDate();
    for (let i = dayOfWeekIndex; i > 0; i--) {
        grid.push({ key: `prev-${i}`, day: prevMonthDays - i + 1, date: null, bookings: [], isCurrentMonth: false });
    }

    // Current month's days
    for (let day = 1; day <= daysInMonth; day++) {
      const date = new Date(year, month, day);
      const dayBookings = filteredBookings.filter(booking => {
        const startDate = new Date(booking.startDate);
        const endDate = new Date(booking.endDate);
        startDate.setHours(0,0,0,0);
        endDate.setHours(0,0,0,0);
        date.setHours(0,0,0,0);
        return date >= startDate && date <= endDate;
      });
      grid.push({ key: date.toISOString(), day, date, bookings: dayBookings, isCurrentMonth: true });
    }
    
    // Next month's days
    const nextMonthDays = 42 - grid.length; // 6 rows * 7 days
    for (let i = 1; i <= nextMonthDays; i++) {
        grid.push({ key: `next-${i}`, day: i, date: null, bookings: [], isCurrentMonth: false });
    }

    const daysOfWeek = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];

    return (
        <>
            <div className="grid grid-cols-7">
                {daysOfWeek.map(day => (
                    <div key={day} className="text-center font-semibold text-sm text-muted-foreground py-2 border-b">
                    {day}
                    </div>
                ))}
            </div>
            <div className="grid grid-cols-7 grid-rows-6 flex-1">
                {grid.map(({ key, day, date, bookings, isCurrentMonth }) => (
                <div
                    key={key}
                    className={cn(
                        "relative border-r border-b p-2 flex flex-col min-h-[100px]",
                        !isCurrentMonth && "bg-gray-50"
                    )}
                >
                    {day && (
                    <span className={cn(
                        "text-sm font-medium",
                        !isCurrentMonth && "text-gray-400",
                        date && isSameDay(date, new Date()) ? 'bg-primary text-primary-foreground rounded-full h-6 w-6 flex items-center justify-center' : ''
                    )}>
                        {day}
                    </span>
                    )}
                    <div className="flex-1 mt-1 space-y-1 overflow-y-auto">
                        {bookings.map(booking => (
                            <button
                                key={booking.id}
                                onClick={() => handleOpenDetailModal(booking)}
                                className={cn(
                                    "w-full text-left text-[11px] font-semibold p-1 rounded-md border truncate transition-opacity hover:opacity-80 focus:outline-none focus:ring-2 focus:ring-ring",
                                    getStatusColor(booking.status)
                                )}
                                title={`${booking.assetName} - ${booking.userName}`}
                            >
                                {booking.assetName}
                            </button>
                        ))}
                    </div>
                </div>
                ))}
            </div>
        </>
    );
  };

  const renderWeekView = () => {
      const startOfWeek = getStartOfWeek(currentDate);
      const days = Array.from({ length: 7 }).map((_, i) => addDays(startOfWeek, i));
      
      return (
         <div className="grid grid-cols-7 flex-1 border-t">
             {days.map(day => {
                const dayBookings = filteredBookings.filter(booking => {
                    const startDate = new Date(booking.startDate);
                    const endDate = new Date(booking.endDate);
                    startDate.setHours(0,0,0,0);
                    endDate.setHours(0,0,0,0);
                    const currentDay = new Date(day);
                    currentDay.setHours(0,0,0,0);
                    return currentDay >= startDate && currentDay <= endDate;
                });

                return (
                    <div key={day.toISOString()} className="border-r p-2 flex flex-col">
                        <div className="text-center mb-2">
                           <p className="text-xs text-muted-foreground">{day.toLocaleDateString('id-ID', { weekday: 'short' })}</p>
                            <span className={cn(
                                "text-lg font-medium",
                                isSameDay(day, new Date()) ? 'bg-primary text-primary-foreground rounded-full h-8 w-8 flex items-center justify-center mx-auto' : ''
                            )}>
                                {day.getDate()}
                            </span>
                        </div>
                        <div className="flex-1 space-y-2 overflow-y-auto">
                            {dayBookings.map(booking => (
                                <button
                                    key={booking.id}
                                    onClick={() => handleOpenDetailModal(booking)}
                                    className={cn(
                                        "w-full text-left text-xs p-2 rounded-md border transition-opacity hover:opacity-80 focus:outline-none focus:ring-2 focus:ring-ring", 
                                        getStatusColor(booking.status)
                                    )}
                                >
                                    <p className="font-bold truncate">{booking.assetName}</p>
                                    <p className="truncate text-[11px]">{booking.userName}</p>
                                </button>
                            ))}
                        </div>
                    </div>
                )
             })}
         </div>
      )
  };

  const renderDayView = () => {
    const dayBookings = filteredBookings.filter(booking => {
        const startDate = new Date(booking.startDate);
        const endDate = new Date(booking.endDate);
        startDate.setHours(0,0,0,0);
        endDate.setHours(0,0,0,0);
        const currentDay = new Date(currentDate);
        currentDay.setHours(0,0,0,0);
        return currentDay >= startDate && currentDay <= endDate;
    }).sort((a,b) => a.assetName.localeCompare(b.assetName));

    return (
        <div className="flex-1 overflow-y-auto p-4 border-t">
            {dayBookings.length > 0 ? (
                <ul className="space-y-3">
                    {dayBookings.map(booking => (
                         <li key={booking.id}>
                            <button
                                onClick={() => handleOpenDetailModal(booking)}
                                className={cn(
                                    "w-full text-left p-4 rounded-lg border flex items-center transition-shadow hover:shadow-md focus:outline-none focus:ring-2 focus:ring-ring",
                                    getStatusColor(booking.status)
                                )}
                            >
                                <div className="flex-1">
                                    <p className="font-bold text-base">{booking.assetName}</p>
                                    <p className="text-sm">Tujuan: {booking.purpose}</p>
                                    <p className="text-xs text-muted-foreground">Peminjam: {booking.userName}</p>
                                </div>
                                <span className="text-sm font-semibold">{booking.status}</span>
                            </button>
                        </li>
                    ))}
                </ul>
            ) : (
                <div className="flex items-center justify-center h-full text-muted-foreground">
                    Tidak ada peminjaman untuk hari ini.
                </div>
            )}
        </div>
    );
  };

  const renderView = () => {
    switch (view) {
        case 'month': return renderMonthView();
        case 'week': return renderWeekView();
        case 'day': return renderDayView();
        default: return null;
    }
  }

  return (
    <>
    <Card className="h-full flex flex-col">
       <CardHeader>
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <CardTitle className="text-2xl font-bold">
            {calendarTitle}
          </CardTitle>
          <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto justify-start sm:justify-end">
            <div className="flex items-center">
                <Button variant="outline" size="icon" className="rounded-r-none h-9" onClick={() => handleDateNavigation('prev')}>
                    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4"><path d="m15 18-6-6 6-6"/></svg>
                </Button>
                <Button variant="outline" className="rounded-none border-l-0 border-r-0 px-3 h-9" onClick={() => handleDateNavigation('today')}>Hari Ini</Button>
                <Button variant="outline" size="icon" className="rounded-l-none h-9" onClick={() => handleDateNavigation('next')}>
                    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4"><path d="m9 18 6-6-6-6"/></svg>
                </Button>
            </div>
            <div className="flex items-center bg-gray-100 p-1 rounded-md">
                <Button variant={view === 'month' ? 'secondary' : 'ghost'} size="sm" className="px-3 h-7" onClick={() => setView('month')}>Bulan</Button>
                <Button variant={view === 'week' ? 'secondary' : 'ghost'} size="sm" className="px-3 h-7" onClick={() => setView('week')}>Minggu</Button>
                <Button variant={view === 'day' ? 'secondary' : 'ghost'} size="sm" className="px-3 h-7" onClick={() => setView('day')}>Hari</Button>
            </div>
          </div>
        </div>
         <div className="flex flex-col sm:flex-row gap-2 mt-4 pt-4 border-t">
              <select 
                  value={assetTypeFilter}
                  onChange={(e) => setAssetTypeFilter(e.target.value)}
                  className="h-9 w-full sm:w-auto rounded-md border border-input bg-background px-3 py-1 text-sm ring-offset-background focus:outline-none focus:ring-2 focus:ring-ring"
              >
                  <option value="all">Semua Tipe Aset</option>
                  {Object.values(AssetType).map(type => (
                      <option key={type} value={type}>{type}</option>
                  ))}
              </select>
              <select 
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="h-9 w-full sm:w-auto rounded-md border border-input bg-background px-3 py-1 text-sm ring-offset-background focus:outline-none focus:ring-2 focus:ring-ring"
              >
                  <option value="all">Semua Status</option>
                  {Object.values(BookingStatus).map(status => (
                      <option key={status} value={status}>{status}</option>
                  ))}
              </select>
          </div>
      </CardHeader>
      <CardContent className="flex-1 flex flex-col p-0">
        {loading ? (
           <div className="flex-1 flex items-center justify-center">Memuat kalender...</div>
        ) : (
            renderView()
        )}
      </CardContent>
    </Card>
    <BookingDetailModal
        isOpen={isDetailModalOpen}
        onClose={handleCloseDetailModal}
        booking={selectedBooking}
    />
    </>
  );
};

export default BookingCalendarPage;
