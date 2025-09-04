import React, { useState, useEffect, useCallback } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/Card';
import { Button } from './ui/Button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from './ui/Table';
import { Unit } from '../types';
import { getUnits, createUnit, updateUnit, deleteUnit } from '../services/api';
import { Edit, PlusCircle, Trash2 } from './icons';
import UnitFormModal from './UnitFormModal';
import ConfirmationModal from './ConfirmationModal';

const UnitManagementPage: React.FC = () => {
    const [units, setUnits] = useState<Unit[]>([]);
    const [loading, setLoading] = useState(true);
    const [isFormModalOpen, setIsFormModalOpen] = useState(false);
    const [isConfirmModalOpen, setIsConfirmModalOpen] = useState(false);
    const [selectedUnit, setSelectedUnit] = useState<Unit | null>(null);
    const [error, setError] = useState<string | null>(null);

    const fetchUnitsData = useCallback(async () => {
        try {
            setLoading(true);
            setError(null);
            const data = await getUnits();
            setUnits(data);
        } catch (error) {
            console.error("Failed to fetch units:", error);
            setError("Gagal memuat data unit.");
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchUnitsData();
    }, [fetchUnitsData]);

    const handleOpenFormModal = (unit: Unit | null = null) => {
        setSelectedUnit(unit);
        setIsFormModalOpen(true);
    };

    const handleCloseFormModal = () => {
        setIsFormModalOpen(false);
        setSelectedUnit(null);
    };

    const handleOpenConfirmModal = (unit: Unit) => {
        setSelectedUnit(unit);
        setIsConfirmModalOpen(true);
    };

    const handleCloseConfirmModal = () => {
        setIsConfirmModalOpen(false);
        setSelectedUnit(null);
        setError(null); // Clear previous errors
    };

    const handleSaveUnit = async (unitData: Omit<Unit, 'id'>) => {
        try {
            if (selectedUnit) {
                await updateUnit(selectedUnit.id, unitData);
            } else {
                await createUnit(unitData);
            }
            await fetchUnitsData();
            handleCloseFormModal();
        } catch (error) {
            console.error("Failed to save unit:", error);
        }
    };

    const handleDeleteUnit = async () => {
        if (selectedUnit) {
            try {
                setError(null);
                await deleteUnit(selectedUnit.id);
                await fetchUnitsData();
                handleCloseConfirmModal();
            } catch (error: any) {
                console.error("Failed to delete unit:", error);
                setError(error.message || "Gagal menghapus unit.");
            }
        }
    };

    return (
        <>
            <Card>
                <CardHeader className="flex flex-row items-center justify-between">
                    <div>
                        <CardTitle>Manajemen Data Unit</CardTitle>
                        <CardDescription>
                            Kelola unit, fakultas, atau departemen dalam universitas.
                        </CardDescription>
                    </div>
                    <Button onClick={() => handleOpenFormModal()}>
                        <PlusCircle className="w-4 h-4 mr-2" />
                        Tambah Unit
                    </Button>
                </CardHeader>
                <CardContent>
                    {loading ? (
                        <div className="text-center py-10">Memuat data unit...</div>
                    ) : (
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>ID Unit</TableHead>
                                    <TableHead>Nama Unit</TableHead>
                                    <TableHead className="text-right">Aksi</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {units.length > 0 ? (
                                    units.map((unit) => (
                                        <TableRow key={unit.id}>
                                            <TableCell className="font-mono text-xs">{unit.id}</TableCell>
                                            <TableCell className="font-medium">{unit.name}</TableCell>
                                            <TableCell className="text-right">
                                                <Button variant="ghost" size="icon" onClick={() => handleOpenFormModal(unit)}>
                                                    <Edit className="h-4 w-4" />
                                                </Button>
                                                <Button variant="ghost" size="icon" className="text-destructive" onClick={() => handleOpenConfirmModal(unit)}>
                                                    <Trash2 className="h-4 w-4" />
                                                </Button>
                                            </TableCell>
                                        </TableRow>
                                    ))
                                ) : (
                                    <TableRow>
                                        <TableCell colSpan={3} className="h-24 text-center">
                                            Tidak ada data unit.
                                        </TableCell>
                                    </TableRow>
                                )}
                            </TableBody>
                        </Table>
                    )}
                </CardContent>
            </Card>

            <UnitFormModal
                isOpen={isFormModalOpen}
                onClose={handleCloseFormModal}
                onSave={handleSaveUnit}
                unit={selectedUnit}
            />

            <ConfirmationModal
                isOpen={isConfirmModalOpen}
                onClose={handleCloseConfirmModal}
                onConfirm={handleDeleteUnit}
                title="Hapus Unit"
                message={error ? error : `Anda yakin ingin menghapus unit "${selectedUnit?.name}"? Tindakan ini tidak dapat dibatalkan.`}
                isError={!!error}
            />
        </>
    );
};

export default UnitManagementPage;
