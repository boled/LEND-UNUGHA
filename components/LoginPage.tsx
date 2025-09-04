import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { User } from '../types';
import { getUsers } from '../services/api';
import { Button } from './ui/Button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/Card';
import { Building } from './icons';

interface LoginPageProps {
    onNavigateToHome: () => void;
}

const LoginPage: React.FC<LoginPageProps> = ({ onNavigateToHome }) => {
  const [users, setUsers] = useState<User[]>([]);
  const [selectedUserId, setSelectedUserId] = useState<string>('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const { login } = useAuth();

  useEffect(() => {
    const loadUsers = async () => {
      try {
        const usersData = await getUsers();
        setUsers(usersData);
        if (usersData.length > 0) {
          setSelectedUserId(usersData[0].id);
        }
      } catch (err) {
        setError('Gagal memuat daftar pengguna.');
      }
    };
    loadUsers();
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedUserId) {
      setError('Silakan pilih pengguna untuk login.');
      return;
    }
    setIsLoading(true);
    setError('');
    try {
      await login(selectedUserId);
    } catch (err) {
      setError('Login gagal. Silakan coba lagi.');
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gray-100 p-4">
      <Card className="w-full max-w-sm">
        <CardHeader className="text-center">
          <div className="flex justify-center items-center mb-4">
              <Building className="h-10 w-10 text-primary" />
              <span className="ml-2 text-2xl font-bold">UNUGHA LEND</span>
          </div>
          <CardTitle>Login ke Sistem Peminjaman</CardTitle>
          <CardDescription>Pilih akun Anda untuk melanjutkan</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleLogin} className="space-y-6">
            <div className="space-y-2">
              <label htmlFor="user-select" className="text-sm font-medium">Pilih Pengguna (Simulasi)</label>
              <select
                id="user-select"
                value={selectedUserId}
                onChange={(e) => setSelectedUserId(e.target.value)}
                className="flex h-10 w-full items-center justify-between rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {users.map((user) => (
                  <option key={user.id} value={user.id}>
                    {user.name} ({user.role})
                  </option>
                ))}
              </select>
            </div>
            {error && <p className="text-sm text-red-600">{error}</p>}
            <Button type="submit" className="w-full" disabled={isLoading || !selectedUserId}>
              {isLoading ? 'Logging in...' : 'Login'}
            </Button>
          </form>
        </CardContent>
      </Card>
      <Button variant="link" className="mt-6" onClick={onNavigateToHome}>
        Kembali ke Halaman Utama
      </Button>
    </div>
  );
};

export default LoginPage;