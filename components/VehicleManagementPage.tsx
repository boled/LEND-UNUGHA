import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/Card';
import { Button } from './ui/Button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from './ui/Table';
import { Vehicle } from '../types';
import { getVehicles, createVehicle, updateVehicle, deleteVehicle } from '../services/api';
import { Edit, PlusCircle, Trash2 } from './icons';
import VehicleFormModal from './VehicleFormModal';
import ConfirmationModal from './ConfirmationModal';
import { Badge } from './ui/Badge';
import { Input } from './ui/Input';

const VehicleManagementPage: React.FC = () => {
    const [vehicles, setVehicles] = useState<Vehicle[]>([]);
    const [loading, setLoading] = useState(true);
    const [isFormModalOpen, setIsFormModalOpen] = useState(false);
    const [isConfirmModalOpen, setIsConfirmModalOpen] = useState(false);
    const [selectedVehicle, setSelectedVehicle] = useState<Vehicle | null>(null);

    // Search and filter states
    const [searchQuery, setSearchQuery] = useState('');
    const [typeFilter, setTypeFilter] = useState('all');

    const fetchVehiclesData = useCallback(async () => {
        try {
            setLoading(true);
            const data = await getVehicles();
            setVehicles(data);
        } catch (error) {
            console.error("Failed to fetch vehicles:", error);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchVehiclesData();
    }, [fetchVehiclesData]);

    const filteredVehicles = useMemo(() => {
        return vehicles.filter(vehicle => {
            const searchMatch = vehicle.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                                vehicle.licensePlate.toLowerCase().includes(searchQuery.toLowerCase());
            const typeMatch = typeFilter === 'all' || vehicle.vehicleType === typeFilter;
            return searchMatch && typeMatch;
        });
    }, [vehicles, searchQuery, typeFilter]);

    const handleOpenFormModal = (vehicle: Vehicle | null = null) => {
        setSelectedVehicle(vehicle);
        setIsFormModalOpen(true);
    };

    const handleCloseFormModal = () => {
        setIsFormModalOpen(false);
        setSelectedVehicle(null);
    };

    const handleOpenConfirmModal = (vehicle: Vehicle) => {
        setSelectedVehicle(vehicle);
        setIsConfirmModalOpen(true);
    };

    const handleCloseConfirmModal = () => {
        setIsConfirmModalOpen(false);
        setSelectedVehicle(null);
    };

    const handleSaveVehicle = async (vehicleData: Omit<Vehicle, 'id'>) => {
        try {
            if (selectedVehicle) {
                await updateVehicle(selectedVehicle.id, vehicleData);
            } else {
                await createVehicle(vehicleData);
            }
            await fetchVehiclesData();
            handleCloseFormModal();
        } catch (error) {
            console.error("Failed to save vehicle:", error);
        }
    };

    const handleDeleteVehicle = async () => {
        if (selectedVehicle) {
            try {
                await deleteVehicle(selectedVehicle.id);
                await fetchVehiclesData();
                handleCloseConfirmModal();
            } catch (error) {
                console.error("Failed to delete vehicle:", error);
            }
        }
    };

    return (
        <>
            <Card>
                <CardHeader>
                    <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                        <div>
                            <CardTitle>Manajemen Data Kendaraan</CardTitle>
                            <CardDescription>
                                Kelola daftar kendaraan yang tersedia untuk dipinjam.
                            </CardDescription>
                        </div>
                        <Button onClick={() => handleOpenFormModal()}>
                            <PlusCircle className="w-4 h-4 mr-2" />
                            Tambah Kendaraan
                        </Button>
                    </div>
                     <div className="flex flex-col sm:flex-row gap-2 mt-4 pt-4 border-t">
                        <Input
                            placeholder="Cari nama atau plat nomor..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="w-full sm:w-auto flex-grow"
                        />
                         <select 
                            value={typeFilter}
                            onChange={(e) => setTypeFilter(e.target.value)}
                            className="h-10 w-full sm:w-auto rounded-md border border-input bg-background px-3 py-2 text-sm"
                        >
                            <option value="all">Semua Jenis</option>
                            <option value="Mobil">Mobil</option>
                            <option value="Motor">Motor</option>
                        </select>
                    </div>
                </CardHeader>
                <CardContent>
                    {loading ? (
                        <div className="text-center py-10">Memuat data kendaraan...</div>
                    ) : (
                        <div className="overflow-x-auto">
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Nama Kendaraan</TableHead>
                                    <TableHead>Plat Nomor</TableHead>
                                    <TableHead>Jenis</TableHead>
                                    <TableHead className="text-right">Aksi</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {filteredVehicles.length > 0 ? (
                                    filteredVehicles.map((vehicle) => (
                                        <TableRow key={vehicle.id}>
                                            <TableCell className="font-medium">{vehicle.name}</TableCell>
                                            <TableCell>{vehicle.licensePlate}</TableCell>
                                            <TableCell>
                                                <Badge variant="secondary">{vehicle.vehicleType}</Badge>
                                            </TableCell>
                                            <TableCell className="text-right">
                                                <Button variant="ghost" size="icon" onClick={() => handleOpenFormModal(vehicle)}>
                                                    <Edit className="h-4 w-4" />
                                                </Button>
                                                <Button variant="ghost" size="icon" className="text-destructive" onClick={() => handleOpenConfirmModal(vehicle)}>
                                                    <Trash2 className="h-4 w-4" />
                                                </Button>
                                            </TableCell>
                                        </TableRow>
                                    ))
                                ) : (
                                    <TableRow>
                                        <TableCell colSpan={4} className="h-24 text-center">
                                            Tidak ada kendaraan yang cocok dengan kriteria.
                                        </TableCell>
                                    </TableRow>
                                )}
                            </TableBody>
                        </Table>
                        </div>
                    )}
                </CardContent>
            </Card>

            <VehicleFormModal
                isOpen={isFormModalOpen}
                onClose={handleCloseFormModal}
                onSave={handleSaveVehicle}
                vehicle={selectedVehicle}
            />

            <ConfirmationModal
                isOpen={isConfirmModalOpen}
                onClose={handleCloseConfirmModal}
                onConfirm={handleDeleteVehicle}
                title="Hapus Kendaraan"
                message={`Anda yakin ingin menghapus kendaraan "${selectedVehicle?.name}"? Tindakan ini tidak dapat dibatalkan.`}
            />
        </>
    );
};

export default VehicleManagementPage;
