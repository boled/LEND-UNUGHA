import React, { useState, useEffect } from 'react';
import { Unit, User } from '../types';
import { getUnits, registerUser } from '../services/api';
import { Button } from './ui/Button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/Card';
import { Building, CheckCircle } from './icons';
import { Input } from './ui/Input';
import { Label } from './ui/Label';
import { cn } from '../lib/utils';

interface RegistrationPageProps {
    onNavigateToLogin: () => void;
    onNavigateToHome: () => void;
}

const RegistrationPage: React.FC<RegistrationPageProps> = ({ onNavigateToLogin, onNavigateToHome }) => {
    const [units, setUnits] = useState<Unit[]>([]);
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        phoneNumber: '',
        role: 'Mahasiswa' as 'Mahasiswa' | 'Dosen',
        unitId: '',
    });
    const [errors, setErrors] = useState<{ [key: string]: string }>({});
    const [isLoading, setIsLoading] = useState(false);
    const [isSuccess, setIsSuccess] = useState(false);
    const [serverError, setServerError] = useState('');

    useEffect(() => {
        const loadUnits = async () => {
            try {
                const unitsData = await getUnits();
                setUnits(unitsData);
            } catch (err) {
                setServerError('Gagal memuat daftar unit. Coba segarkan halaman.');
            }
        };
        loadUnits();
    }, []);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const validate = (): boolean => {
        const newErrors: { [key: string]: string } = {};
        if (!formData.name.trim()) newErrors.name = 'Nama lengkap wajib diisi.';
        
        if (!formData.email.trim()) {
            newErrors.email = 'Email wajib diisi.';
        } else if (!/^[^\s@]+@unugha\.ac\.id$/.test(formData.email)) {
            newErrors.email = 'Format email tidak valid. Gunakan email @unugha.ac.id.';
        }

        if (!formData.phoneNumber.trim()) {
            newErrors.phoneNumber = 'Nomor telepon wajib diisi.';
        } else if (!/^62\d{8,13}$/.test(formData.phoneNumber.trim())) {
            newErrors.phoneNumber = 'Format nomor telepon tidak valid. Harus diawali 62 dan total 10-15 digit.';
        }

        if (!formData.unitId) newErrors.unitId = 'Unit/Fakultas wajib dipilih.';
        
        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setServerError('');
        if (!validate()) return;
        
        setIsLoading(true);
        try {
            await registerUser(formData);
            setIsSuccess(true);
        } catch (err: any) {
            setServerError(err.message || 'Registrasi gagal. Silakan coba lagi.');
        } finally {
            setIsLoading(false);
        }
    };

    if (isSuccess) {
        return (
            <div className="flex flex-col items-center justify-center min-h-screen bg-gray-100 p-4">
                 <Card className="w-full max-w-sm text-center">
                    <CardHeader>
                        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-green-100">
                           <CheckCircle className="h-6 w-6 text-green-600" />
                        </div>
                        <CardTitle className="mt-4">Registrasi Berhasil!</CardTitle>
                        <CardDescription>
                            Akun Anda telah berhasil dibuat. Silakan login untuk melanjutkan.
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <Button className="w-full" onClick={onNavigateToLogin}>
                            Lanjut ke Halaman Login
                        </Button>
                    </CardContent>
                </Card>
            </div>
        )
    }

    return (
        <div className="flex flex-col items-center justify-center min-h-screen bg-gray-100 p-4">
            <Card className="w-full max-w-lg">
                <CardHeader className="text-center">
                    <div className="flex justify-center items-center mb-4">
                        <Building className="h-10 w-10 text-primary" />
                        <span className="ml-2 text-2xl font-bold">UNUGHA LEND</span>
                    </div>
                    <CardTitle>Buat Akun Baru</CardTitle>
                    <CardDescription>Isi formulir di bawah ini untuk mendaftar.</CardDescription>
                </CardHeader>
                <CardContent>
                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div className="space-y-2">
                            <Label htmlFor="name">Nama Lengkap</Label>
                            <Input id="name" name="name" value={formData.name} onChange={handleChange} placeholder="cth: Budi Santoso" className={cn(errors.name && 'border-destructive')} />
                            {errors.name && <p className="text-sm text-red-600 mt-1">{errors.name}</p>}
                        </div>

                         <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label htmlFor="email">Email</Label>
                                <Input id="email" name="email" type="email" value={formData.email} onChange={handleChange} placeholder="cth: budi.s@unugha.ac.id" className={cn(errors.email && 'border-destructive')} />
                                {errors.email && <p className="text-sm text-red-600 mt-1">{errors.email}</p>}
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="phoneNumber">No. Telepon (Format: 62...)</Label>
                                <Input id="phoneNumber" name="phoneNumber" value={formData.phoneNumber} onChange={handleChange} placeholder="cth: 6281234567890" className={cn(errors.phoneNumber && 'border-destructive')} />
                                {errors.phoneNumber && <p className="text-sm text-red-600 mt-1">{errors.phoneNumber}</p>}
                            </div>
                        </div>

                         <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label htmlFor="unitId">Unit/Fakultas</Label>
                                <select id="unitId" name="unitId" value={formData.unitId} onChange={handleChange} className={cn('flex h-10 w-full items-center justify-between rounded-md border border-input bg-background px-3 py-2 text-sm', errors.unitId && 'border-destructive')}>
                                    <option value="" disabled>-- Pilih Unit --</option>
                                    {units.map(unit => (
                                        <option key={unit.id} value={unit.id}>{unit.name}</option>
                                    ))}
                                </select>
                                {errors.unitId && <p className="text-sm text-red-600 mt-1">{errors.unitId}</p>}
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="role">Peran</Label>
                                <select id="role" name="role" value={formData.role} onChange={handleChange} className="flex h-10 w-full items-center justify-between rounded-md border border-input bg-background px-3 py-2 text-sm">
                                    <option value="Mahasiswa">Mahasiswa</option>
                                    <option value="Dosen">Dosen</option>
                                </select>
                            </div>
                        </div>

                        {serverError && <p className="text-sm text-red-600 p-3 bg-red-50 rounded-md text-center">{serverError}</p>}
                        
                        <Button type="submit" className="w-full" disabled={isLoading}>
                            {isLoading ? 'Mendaftarkan...' : 'Daftar'}
                        </Button>
                    </form>
                </CardContent>
            </Card>
             <div className="mt-6 text-center text-sm">
                <Button variant="link" onClick={onNavigateToLogin}>Sudah punya akun? Login</Button>
                <span className="text-muted-foreground mx-1">|</span>
                <Button variant="link" onClick={onNavigateToHome}>Kembali ke Halaman Utama</Button>
            </div>
        </div>
    );
};

export default RegistrationPage;