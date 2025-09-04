import { Asset, Booking, BookingStatus, Room, User, Vehicle, Unit, Rule, DashboardStats } from '../types';

const API_BASE = '/api';

const apiFetch = async (url: string, options: RequestInit = {}) => {
    const headers = new Headers(options.headers || {});
    // Set default Content-Type if a body exists and Content-Type is not already set
    if (options.body && !headers.has('Content-Type')) {
        headers.set('Content-Type', 'application/json');
    }
    
    const userId = localStorage.getItem('userId');
    if (userId) {
        headers.set('X-User-Id', userId);
    }

    const response = await fetch(`${API_BASE}${url}`, {
        ...options,
        headers,
    });
    
    if (!response.ok) {
        const error = await response.json().catch(() => ({ message: 'An unknown error occurred' }));
        throw new Error(error.message || `HTTP error ${response.status}`);
    }
    
    const contentType = response.headers.get("content-type");
    if (contentType && contentType.includes("application/json")) {
        return response.json();
    }
    // Return an empty object for successful responses with no JSON body (e.g., DELETE 204)
    return {};
};


const parseDates = (data: any[], dateFields: string[]) => {
    return data.map(item => {
        const newItem = { ...item };
        dateFields.forEach(field => {
            if (newItem[field]) {
                newItem[field] = new Date(newItem[field]);
            }
        });
        return newItem;
    });
};

export const getBookings = async (): Promise<Booking[]> => {
    const data = await apiFetch('/bookings');
    return parseDates(data, ['startDate', 'endDate']) as Booking[];
};

export const getDashboardStats = async (): Promise<DashboardStats> => {
    return apiFetch('/dashboard-stats');
};

export const getAssets = async (): Promise<Asset[]> => {
    return apiFetch('/assets');
};

export const getUserById = async (userId: string): Promise<User> => {
    return apiFetch(`/users/${userId}`);
};


export const createBooking = async (bookingData: Omit<Booking, 'id' | 'status'>): Promise<Booking> => {
    const data = await apiFetch('/bookings', {
        method: 'POST',
        body: JSON.stringify({
            ...bookingData,
            startDate: bookingData.startDate.toISOString(),
            endDate: bookingData.endDate.toISOString(),
        }),
    });
    return {
        ...data,
        startDate: new Date(data.startDate),
        endDate: new Date(data.endDate),
    };
};

export const updateBookingStatus = async (bookingId: string, status: BookingStatus): Promise<Booking> => {
    const data = await apiFetch(`/bookings/${bookingId}/status`, {
        method: 'PUT',
        body: JSON.stringify({ status }),
    });
    return {
        ...data,
        startDate: new Date(data.startDate),
        endDate: new Date(data.endDate),
    };
};

// --- User Management API ---
export const getUsers = async (): Promise<User[]> => {
    return apiFetch('/users');
};

export const getUnits = async (): Promise<Unit[]> => {
    return apiFetch('/units');
};

export const createUser = async (userData: Omit<User, 'id' | 'avatarUrl' | 'unitName'>): Promise<User> => {
    return apiFetch('/users', {
        method: 'POST',
        body: JSON.stringify({
            ...userData,
            avatarUrl: `https://i.pravatar.cc/150?u=user-${Date.now()}`,
        }),
    });
};

export const registerUser = async (userData: Omit<User, 'id' | 'avatarUrl' | 'unitName'>): Promise<{ message: string }> => {
    return apiFetch('/register', {
        method: 'POST',
        body: JSON.stringify(userData),
    });
};

export const updateUser = async (userId: string, userData: Partial<Omit<User, 'id' | 'avatarUrl' | 'unitName'>>): Promise<User> => {
    return apiFetch(`/users/${userId}`, {
        method: 'PUT',
        body: JSON.stringify(userData),
    });
};

export const deleteUser = async (userId: string): Promise<{ success: boolean }> => {
    return apiFetch(`/users/${userId}`, { method: 'DELETE' });
};

// --- Room Management API ---
export const getRooms = async (): Promise<Room[]> => {
    return apiFetch('/rooms');
};

export const createRoom = async (roomData: Omit<Room, 'id'>): Promise<Room> => {
    return apiFetch('/rooms', {
        method: 'POST',
        body: JSON.stringify(roomData),
    });
};

export const updateRoom = async (roomId: string, roomData: Partial<Omit<Room, 'id'>>): Promise<Room> => {
    return apiFetch(`/rooms/${roomId}`, {
        method: 'PUT',
        body: JSON.stringify(roomData),
    });
};

export const deleteRoom = async (roomId: string): Promise<{ success: boolean }> => {
    return apiFetch(`/rooms/${roomId}`, { method: 'DELETE' });
};

// --- Vehicle Management API ---
export const getVehicles = async (): Promise<Vehicle[]> => {
    return apiFetch('/vehicles');
};

export const createVehicle = async (vehicleData: Omit<Vehicle, 'id'>): Promise<Vehicle> => {
    return apiFetch('/vehicles', {
        method: 'POST',
        body: JSON.stringify(vehicleData),
    });
};

export const updateVehicle = async (vehicleId: string, vehicleData: Partial<Omit<Vehicle, 'id'>>): Promise<Vehicle> => {
    return apiFetch(`/vehicles/${vehicleId}`, {
        method: 'PUT',
        body: JSON.stringify(vehicleData),
    });
};

export const deleteVehicle = async (vehicleId: string): Promise<{ success: boolean }> => {
    return apiFetch(`/vehicles/${vehicleId}`, { method: 'DELETE' });
};

// --- Unit Management API ---
export const createUnit = async (unitData: Omit<Unit, 'id'>): Promise<Unit> => {
    return apiFetch('/units', {
        method: 'POST',
        body: JSON.stringify(unitData),
    });
};

export const updateUnit = async (unitId: string, unitData: Partial<Omit<Unit, 'id'>>): Promise<Unit> => {
    return apiFetch(`/units/${unitId}`, {
        method: 'PUT',
        body: JSON.stringify(unitData),
    });
};

export const deleteUnit = async (unitId: string): Promise<{ success: boolean }> => {
    return apiFetch(`/units/${unitId}`, { method: 'DELETE' });
};

// --- Rule Management API ---
export const getRules = async (): Promise<Rule[]> => {
    return apiFetch('/rules');
};

export const createRule = async (ruleData: Omit<Rule, 'id'>): Promise<Rule> => {
    return apiFetch('/rules', {
        method: 'POST',
        body: JSON.stringify(ruleData),
    });
};

export const updateRule = async (ruleId: string, ruleData: Partial<Omit<Rule, 'id'>>): Promise<Rule> => {
    return apiFetch(`/rules/${ruleId}`, {
        method: 'PUT',
        body: JSON.stringify(ruleData),
    });
};

export const deleteRule = async (ruleId: string): Promise<{ success: boolean }> => {
    return apiFetch(`/rules/${ruleId}`, { method: 'DELETE' });
};