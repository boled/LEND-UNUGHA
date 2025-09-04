import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/Card';
import { Button } from './ui/Button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from './ui/Table';
import { Room } from '../types';
import { getRooms, createRoom, updateRoom, deleteRoom } from '../services/api';
import { Edit, PlusCircle, Trash2, Users } from './icons';
import RoomFormModal from './RoomFormModal';
import ConfirmationModal from './ConfirmationModal';
import { Input } from './ui/Input';

const RoomManagementPage: React.FC = () => {
    const [rooms, setRooms] = useState<Room[]>([]);
    const [loading, setLoading] = useState(true);
    const [isFormModalOpen, setIsFormModalOpen] = useState(false);
    const [isConfirmModalOpen, setIsConfirmModalOpen] = useState(false);
    const [selectedRoom, setSelectedRoom] = useState<Room | null>(null);

    // Search and filter states
    const [searchQuery, setSearchQuery] = useState('');
    const [locationFilter, setLocationFilter] = useState('all');

    const fetchRoomsData = useCallback(async () => {
        try {
            setLoading(true);
            const data = await getRooms();
            setRooms(data);
        } catch (error) {
            console.error("Failed to fetch rooms:", error);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchRoomsData();
    }, [fetchRoomsData]);

    const uniqueLocations = useMemo(() => {
        const locations = new Set(rooms.map(room => room.location));
        return Array.from(locations);
    }, [rooms]);

    const filteredRooms = useMemo(() => {
        return rooms.filter(room => {
            const searchMatch = room.name.toLowerCase().includes(searchQuery.toLowerCase());
            const locationMatch = locationFilter === 'all' || room.location === locationFilter;
            return searchMatch && locationMatch;
        });
    }, [rooms, searchQuery, locationFilter]);


    const handleOpenFormModal = (room: Room | null = null) => {
        setSelectedRoom(room);
        setIsFormModalOpen(true);
    };

    const handleCloseFormModal = () => {
        setIsFormModalOpen(false);
        setSelectedRoom(null);
    };

    const handleOpenConfirmModal = (room: Room) => {
        setSelectedRoom(room);
        setIsConfirmModalOpen(true);
    };

    const handleCloseConfirmModal = () => {
        setIsConfirmModalOpen(false);
        setSelectedRoom(null);
    };

    const handleSaveRoom = async (roomData: Omit<Room, 'id'>) => {
        try {
            if (selectedRoom) {
                await updateRoom(selectedRoom.id, roomData);
            } else {
                await createRoom(roomData);
            }
            await fetchRoomsData();
            handleCloseFormModal();
        } catch (error) {
            console.error("Failed to save room:", error);
        }
    };

    const handleDeleteRoom = async () => {
        if (selectedRoom) {
            try {
                await deleteRoom(selectedRoom.id);
                await fetchRoomsData();
                handleCloseConfirmModal();
            } catch (error) {
                console.error("Failed to delete room:", error);
            }
        }
    };

    return (
        <>
            <Card>
                <CardHeader>
                    <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                        <div>
                            <CardTitle>Manajemen Data Ruangan</CardTitle>
                            <CardDescription>
                                Kelola daftar ruangan yang tersedia untuk dipinjam.
                            </CardDescription>
                        </div>
                        <Button onClick={() => handleOpenFormModal()}>
                            <PlusCircle className="w-4 h-4 mr-2" />
                            Tambah Ruangan
                        </Button>
                    </div>
                    <div className="flex flex-col sm:flex-row gap-2 mt-4 pt-4 border-t">
                        <Input
                            placeholder="Cari nama ruangan..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="w-full sm:w-auto flex-grow"
                        />
                         <select 
                            value={locationFilter}
                            onChange={(e) => setLocationFilter(e.target.value)}
                            className="h-10 w-full sm:w-auto rounded-md border border-input bg-background px-3 py-2 text-sm"
                        >
                            <option value="all">Semua Lokasi</option>
                            {uniqueLocations.map(location => (
                                <option key={location} value={location}>{location}</option>
                            ))}
                        </select>
                    </div>
                </CardHeader>
                <CardContent>
                    {loading ? (
                        <div className="text-center py-10">Memuat data ruangan...</div>
                    ) : (
                        <div className="overflow-x-auto">
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Nama Ruangan</TableHead>
                                    <TableHead>Lokasi</TableHead>
                                    <TableHead>Kapasitas</TableHead>
                                    <TableHead className="text-right">Aksi</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {filteredRooms.length > 0 ? (
                                    filteredRooms.map((room) => (
                                        <TableRow key={room.id}>
                                            <TableCell className="font-medium">{room.name}</TableCell>
                                            <TableCell>{room.location}</TableCell>
                                            <TableCell>
                                                <div className="flex items-center">
                                                    <Users className="h-4 w-4 mr-2 text-muted-foreground" />
                                                    {room.capacity}
                                                </div>
                                            </TableCell>
                                            <TableCell className="text-right">
                                                <Button variant="ghost" size="icon" onClick={() => handleOpenFormModal(room)}>
                                                    <Edit className="h-4 w-4" />
                                                </Button>
                                                <Button variant="ghost" size="icon" className="text-destructive" onClick={() => handleOpenConfirmModal(room)}>
                                                    <Trash2 className="h-4 w-4" />
                                                </Button>
                                            </TableCell>
                                        </TableRow>
                                    ))
                                ) : (
                                    <TableRow>
                                        <TableCell colSpan={4} className="h-24 text-center">
                                            Tidak ada ruangan yang cocok dengan kriteria.
                                        </TableCell>
                                    </TableRow>
                                )}
                            </TableBody>
                        </Table>
                        </div>
                    )}
                </CardContent>
            </Card>

            <RoomFormModal
                isOpen={isFormModalOpen}
                onClose={handleCloseFormModal}
                onSave={handleSaveRoom}
                room={selectedRoom}
            />

            <ConfirmationModal
                isOpen={isConfirmModalOpen}
                onClose={handleCloseConfirmModal}
                onConfirm={handleDeleteRoom}
                title="Hapus Ruangan"
                message={`Anda yakin ingin menghapus ruangan "${selectedRoom?.name}"? Tindakan ini tidak dapat dibatalkan.`}
            />
        </>
    );
};

export default RoomManagementPage;
