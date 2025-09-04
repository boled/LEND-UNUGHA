import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/Card';
import { Button } from './ui/Button';
import { Input } from './ui/Input';
import { Label } from './ui/Label';
import { getWhatsappSettings, saveWhatsappSettings, WhatsappSettings } from '../services/whatsappApi';
import { MessageSquare } from './icons';

const WhatsappSettingsPage: React.FC = () => {
    const [settings, setSettings] = useState<WhatsappSettings | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [isSaving, setIsSaving] = useState(false);
    const [saved, setSaved] = useState(false);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        // Load settings from the backend on component mount
        getWhatsappSettings()
            .then(data => {
                setSettings(data);
                setError(null);
            })
            .catch(err => {
                console.error("Failed to load settings:", err);
                setError("Gagal memuat pengaturan. Silakan coba lagi.");
            })
            .finally(() => {
                setIsLoading(false);
            });
    }, []);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (!settings) return;

        const { name, value, type, checked } = e.target;
        setSettings(prevSettings => {
            if (!prevSettings) return null;
            return {
                ...prevSettings,
                [name]: type === 'checkbox' ? checked : value,
            };
        });
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!settings) return;

        setIsSaving(true);
        setSaved(false);
        setError(null);

        try {
            await saveWhatsappSettings(settings);
            setSaved(true);
            setTimeout(() => setSaved(false), 3000);
        } catch (err) {
            console.error("Failed to save settings:", err);
            setError("Gagal menyimpan pengaturan. Periksa koneksi Anda dan coba lagi.");
        } finally {
            setIsSaving(false);
        }
    };

    if (isLoading) {
        return (
            <Card className="max-w-2xl mx-auto">
                <CardHeader>
                    <CardTitle>Memuat Pengaturan...</CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="text-center p-8">Harap tunggu...</div>
                </CardContent>
            </Card>
        );
    }

    return (
        <Card className="max-w-2xl mx-auto">
            <CardHeader>
                <div className="flex items-center">
                    <MessageSquare className="h-6 w-6 mr-3 text-primary" />
                    <div>
                        <CardTitle>Pengaturan Gateway WhatsApp</CardTitle>
                        <CardDescription>
                            Konfigurasikan notifikasi peminjaman via WhatsApp menggunakan WAHA (WhatsApp HTTP API).
                        </CardDescription>
                    </div>
                </div>
            </CardHeader>
            <CardContent>
                <form onSubmit={handleSubmit} className="space-y-6">
                    <div className="p-4 border bg-blue-50 border-blue-200 rounded-lg text-sm text-blue-700">
                        <p>Pastikan Anda telah menjalankan instance WAHA. Notifikasi akan dikirim oleh backend saat status peminjaman diubah (Disetujui/Ditolak).</p>
                    </div>
                    
                    {error && <p className="text-sm text-red-600 p-3 bg-red-50 rounded-md">{error}</p>}

                    <div className="space-y-2">
                        <Label htmlFor="apiEndpoint">API Endpoint WAHA</Label>
                        <Input
                            id="apiEndpoint"
                            name="apiEndpoint"
                            value={settings?.apiEndpoint || ''}
                            onChange={handleChange}
                            placeholder="cth: http://localhost:3000"
                            disabled={isSaving}
                        />
                        <p className="text-xs text-muted-foreground">URL dasar dari server WAHA Anda.</p>
                    </div>
                    
                    <div className="space-y-2">
                        <Label htmlFor="sessionName">Nama Sesi</Label>
                        <Input
                            id="sessionName"
                            name="sessionName"
                            value={settings?.sessionName || ''}
                            onChange={handleChange}
                            placeholder="cth: default"
                             disabled={isSaving}
                        />
                         <p className="text-xs text-muted-foreground">Nama sesi WhatsApp yang sedang berjalan di WAHA.</p>
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="token">Token / API Key (Opsional)</Label>
                        <Input
                            id="token"
                            name="token"
                            type="password"
                            value={settings?.token || ''}
                            onChange={handleChange}
                            placeholder="Masukkan API Key Anda jika ada"
                             disabled={isSaving}
                        />
                        <p className="text-xs text-muted-foreground">Jika WAHA Anda dilindungi oleh API Key, masukkan di sini.</p>
                    </div>

                    <div className="flex items-center space-x-3">
                         <input
                            type="checkbox"
                            id="enabled"
                            name="enabled"
                            checked={settings?.enabled || false}
                            onChange={handleChange}
                            className="h-4 w-4 rounded border-gray-300 text-primary focus:ring-primary"
                             disabled={isSaving}
                        />
                        <Label htmlFor="enabled" className="font-normal cursor-pointer">
                            Aktifkan Notifikasi WhatsApp
                        </Label>
                    </div>
                    
                    <div className="flex items-center justify-end pt-4 border-t">
                        {saved && !isSaving && <p className="text-sm text-green-600 mr-4">Pengaturan berhasil disimpan!</p>}
                        <Button type="submit" disabled={isSaving}>
                            {isSaving ? 'Menyimpan...' : 'Simpan Pengaturan'}
                        </Button>
                    </div>
                </form>
            </CardContent>
        </Card>
    );
};

export default WhatsappSettingsPage;
