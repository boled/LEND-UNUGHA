import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/Card';
import { Button } from './ui/Button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from './ui/Table';
import { User, Unit } from '../types';
import { getUsers, getUnits, createUser, updateUser, deleteUser } from '../services/api';
import { Edit, PlusCircle, Trash2 } from './icons';
import UserFormModal from './UserFormModal';
import ConfirmationModal from './ConfirmationModal';
import { Badge } from './ui/Badge';
import { Input } from './ui/Input';

const UserManagementPage: React.FC = () => {
    const [users, setUsers] = useState<User[]>([]);
    const [units, setUnits] = useState<Unit[]>([]);
    const [loading, setLoading] = useState(true);
    const [isFormModalOpen, setIsFormModalOpen] = useState(false);
    const [isConfirmModalOpen, setIsConfirmModalOpen] = useState(false);
    const [selectedUser, setSelectedUser] = useState<User | null>(null);

    // Filter and search states
    const [searchQuery, setSearchQuery] = useState('');
    const [roleFilter, setRoleFilter] = useState('all');
    const [unitFilter, setUnitFilter] = useState('all');

    const fetchUsersAndUnits = useCallback(async () => {
        try {
            setLoading(true);
            const [usersData, unitsData] = await Promise.all([getUsers(), getUnits()]);
            setUsers(usersData);
            setUnits(unitsData);
        } catch (error) {
            console.error("Failed to fetch data:", error);
            // Here you might want to show an error message to the user
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchUsersAndUnits();
    }, [fetchUsersAndUnits]);

    const filteredUsers = useMemo(() => {
        return users.filter(user => {
            const searchMatch = user.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                                user.email.toLowerCase().includes(searchQuery.toLowerCase());
            const roleMatch = roleFilter === 'all' || user.role === roleFilter;
            const unitMatch = unitFilter === 'all' || user.unitId === unitFilter;
            return searchMatch && roleMatch && unitMatch;
        });
    }, [users, searchQuery, roleFilter, unitFilter]);


    const handleOpenFormModal = (user: User | null = null) => {
        setSelectedUser(user);
        setIsFormModalOpen(true);
    };

    const handleCloseFormModal = () => {
        setIsFormModalOpen(false);
        setSelectedUser(null);
    };

    const handleOpenConfirmModal = (user: User) => {
        setSelectedUser(user);
        setIsConfirmModalOpen(true);
    };

    const handleCloseConfirmModal = () => {
        setIsConfirmModalOpen(false);
        setSelectedUser(null);
    };

    const handleSaveUser = async (userData: Omit<User, 'id' | 'avatarUrl' | 'unitName'>) => {
        try {
            if (selectedUser) {
                await updateUser(selectedUser.id, userData);
            } else {
                await createUser(userData);
            }
            await fetchUsersAndUnits(); // Refetch data
            handleCloseFormModal();
        } catch (error) {
            console.error("Failed to save user:", error);
        }
    };

    const handleDeleteUser = async () => {
        if (selectedUser) {
            try {
                await deleteUser(selectedUser.id);
                await fetchUsersAndUnits(); // Refetch data
                handleCloseConfirmModal();
            } catch (error) {
                console.error("Failed to delete user:", error);
            }
        }
    };

    return (
        <>
            <Card>
                <CardHeader>
                    <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                        <div>
                            <CardTitle>Manajemen Data Pengguna</CardTitle>
                            <CardDescription>
                                Kelola akun pengguna, peran, dan izin dalam sistem.
                            </CardDescription>
                        </div>
                        <Button onClick={() => handleOpenFormModal()}>
                            <PlusCircle className="w-4 h-4 mr-2" />
                            Tambah Pengguna
                        </Button>
                    </div>
                     <div className="flex flex-col sm:flex-row gap-2 mt-4 pt-4 border-t">
                        <Input
                            placeholder="Cari nama atau email..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="w-full sm:w-auto flex-grow"
                        />
                         <select 
                            value={roleFilter}
                            onChange={(e) => setRoleFilter(e.target.value)}
                             className="h-10 w-full sm:w-auto rounded-md border border-input bg-background px-3 py-2 text-sm"
                        >
                            <option value="all">Semua Peran</option>
                            <option value="Admin">Admin</option>
                            <option value="Dosen">Dosen</option>
                            <option value="Mahasiswa">Mahasiswa</option>
                        </select>
                        <select 
                            value={unitFilter}
                            onChange={(e) => setUnitFilter(e.target.value)}
                             className="h-10 w-full sm:w-auto rounded-md border border-input bg-background px-3 py-2 text-sm"
                        >
                            <option value="all">Semua Unit</option>
                            {units.map(unit => (
                                <option key={unit.id} value={unit.id}>{unit.name}</option>
                            ))}
                        </select>
                    </div>
                </CardHeader>
                <CardContent>
                    {loading ? (
                        <div className="text-center py-10">Memuat data pengguna...</div>
                    ) : (
                        <div className="overflow-x-auto">
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Nama</TableHead>
                                    <TableHead>Email</TableHead>
                                    <TableHead>No. Telepon</TableHead>
                                    <TableHead>Unit</TableHead>
                                    <TableHead>Peran</TableHead>
                                    <TableHead className="text-right">Aksi</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {filteredUsers.length > 0 ? (
                                    filteredUsers.map((user) => (
                                        <TableRow key={user.id}>
                                            <TableCell>
                                                <div className="flex items-center">
                                                    <img src={user.avatarUrl} alt={user.name} className="h-8 w-8 rounded-full mr-3" />
                                                    <span className="font-medium">{user.name}</span>
                                                </div>
                                            </TableCell>
                                            <TableCell>{user.email}</TableCell>
                                            <TableCell>{user.phoneNumber}</TableCell>
                                            <TableCell>{user.unitName}</TableCell>
                                            <TableCell>
                                                <Badge variant={user.role === 'Admin' ? 'destructive' : 'secondary'}>{user.role}</Badge>
                                            </TableCell>
                                            <TableCell className="text-right">
                                                <Button variant="ghost" size="icon" onClick={() => handleOpenFormModal(user)}>
                                                    <Edit className="h-4 w-4" />
                                                </Button>
                                                <Button variant="ghost" size="icon" className="text-destructive" onClick={() => handleOpenConfirmModal(user)}>
                                                    <Trash2 className="h-4 w-4" />
                                                </Button>
                                            </TableCell>
                                        </TableRow>
                                    ))
                                ) : (
                                    <TableRow>
                                        <TableCell colSpan={6} className="h-24 text-center">
                                            Tidak ada pengguna yang cocok dengan kriteria.
                                        </TableCell>
                                    </TableRow>
                                )}
                            </TableBody>
                        </Table>
                        </div>
                    )}
                </CardContent>
            </Card>

            <UserFormModal
                isOpen={isFormModalOpen}
                onClose={handleCloseFormModal}
                onSave={handleSaveUser}
                user={selectedUser}
                units={units}
            />

            <ConfirmationModal
                isOpen={isConfirmModalOpen}
                onClose={handleCloseConfirmModal}
                onConfirm={handleDeleteUser}
                title="Hapus Pengguna"
                message={`Anda yakin ingin menghapus pengguna "${selectedUser?.name}"? Tindakan ini tidak dapat dibatalkan.`}
            />
        </>
    );
};

export default UserManagementPage;