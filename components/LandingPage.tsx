import React from 'react';
import { Button } from './ui/Button';
import { Building, Database, Edit, ClockFast } from './icons';
import { Card, CardContent } from './ui/Card';

interface LandingPageProps {
    onNavigateToLogin: () => void;
    onNavigateToRegister: () => void;
}

const LandingPage: React.FC<LandingPageProps> = ({ onNavigateToLogin, onNavigateToRegister }) => {
    return (
        <div className="bg-background text-foreground">
            {/* Header */}
            <header className="sticky top-0 z-40 w-full border-b bg-background/95 backdrop-blur-sm">
                <div className="container mx-auto flex h-16 items-center justify-between px-4 sm:px-6 lg:px-8">
                    <div className="flex items-center">
                        <Building className="h-8 w-8 text-primary" />
                        <span className="ml-2 text-xl font-bold">UNUGHA LEND</span>
                    </div>
                    <nav className="hidden items-center space-x-6 md:flex">
                        <a href="#features" className="text-sm font-medium text-muted-foreground transition-colors hover:text-accent">Fitur</a>
                        <a href="#guide" className="text-sm font-medium text-muted-foreground transition-colors hover:text-accent">Panduan</a>
                    </nav>
                    <div className="flex items-center space-x-2">
                        <Button variant="outline" onClick={onNavigateToRegister}>
                            Registrasi
                        </Button>
                        <Button 
                            onClick={onNavigateToLogin}
                            className="bg-accent text-accent-foreground hover:bg-accent/90 shadow-md shadow-accent/20 hover:shadow-lg hover:shadow-accent/30 transition-shadow duration-300"
                        >
                            Login
                        </Button>
                    </div>
                </div>
            </header>

            <main>
                {/* Hero Section */}
                <section className="relative py-20 sm:py-28 lg:py-32 text-white bg-gradient-to-br from-primary to-slate-900 overflow-hidden">
                     <div className="absolute inset-0 bg-grid-white/[0.05] bg-[10px_10px] [mask-image:linear-gradient(to_bottom,white,transparent)]"></div>
                    <div className="container mx-auto px-4 sm:px-6 lg:px-8 text-center relative">
                        <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl md:text-6xl">
                            Sistem Peminjaman Aset Terintegrasi
                        </h1>
                        <p className="mt-6 max-w-2xl mx-auto text-lg text-primary-foreground/80">
                            Solusi modern untuk manajemen peminjaman ruangan dan kendaraan di lingkungan UNUGHA Cilacap.
                        </p>
                        <div className="mt-8 flex justify-center gap-x-4">
                            <Button size="lg" onClick={onNavigateToLogin} className="bg-accent text-accent-foreground hover:bg-accent/90">Mulai Pinjam</Button>
                            <Button size="lg" variant="outline" className="border-white/80 text-white hover:bg-white/10 hover:text-white" asChild>
                                <a href="#guide">Lihat Panduan</a>
                            </Button>
                        </div>
                        <div className="mt-16 sm:mt-20">
                            <Card className="max-w-4xl mx-auto shadow-2xl shadow-slate-900/10">
                                <CardContent className="p-2">
                                    <img 
                                        src="https://images.unsplash.com/photo-1551288049-bebda4e38f71?q=80&w=2070&auto=format&fit=crop" 
                                        alt="Dashboard Mockup UNUGHA LEND"
                                        className="rounded-lg object-cover"
                                    />
                                </CardContent>
                            </Card>
                        </div>
                    </div>
                </section>

                {/* Features Section */}
                <section id="features" className="py-20 sm:py-28 lg:py-32 bg-slate-50">
                    <div className="container mx-auto px-4 sm:px-6 lg:px-8">
                        <div className="text-center">
                            <h2 className="text-3xl font-bold tracking-tight">Apa itu UNUGHA LEND?</h2>
                            <p className="mt-4 max-w-2xl mx-auto text-muted-foreground">
                                Platform yang dirancang untuk menyederhanakan dan mengoptimalkan seluruh proses peminjaman aset di kampus.
                            </p>
                        </div>
                        <div className="mt-16 grid grid-cols-1 gap-8 md:grid-cols-3">
                            <FeatureCard 
                                icon={<Database className="h-8 w-8 text-primary" />}
                                title="Sistem Terpusat"
                                description="Semua data peminjaman, ketersediaan aset, dan pengguna dikelola dalam satu platform yang mudah diakses."
                            />
                             <FeatureCard 
                                icon={<Edit className="h-8 w-8 text-primary" />}
                                title="Pengajuan Mudah"
                                description="Antarmuka yang intuitif memungkinkan pengguna untuk mengajukan peminjaman hanya dalam beberapa langkah."
                            />
                             <FeatureCard 
                                icon={<ClockFast className="h-8 w-8 text-primary" />}
                                title="Status Real-time"
                                description="Pantau status pengajuan Anda secara langsung, mulai dari 'Menunggu' hingga 'Disetujui' oleh admin."
                            />
                        </div>
                    </div>
                </section>

                {/* Guide Section */}
                <section id="guide" className="py-20 sm:py-28 lg:py-32">
                    <div className="container mx-auto px-4 sm:px-6 lg:px-8">
                        <div className="text-center">
                            <h2 className="text-3xl font-bold tracking-tight">Panduan Penggunaan</h2>
                            <p className="mt-4 max-w-2xl mx-auto text-muted-foreground">
                                Empat langkah mudah untuk meminjam aset melalui UNUGHA LEND.
                            </p>
                        </div>
                        <div className="mt-16 max-w-2xl mx-auto grid grid-cols-1 gap-12 sm:grid-cols-2 lg:max-w-none lg:grid-cols-4">
                            <GuideStep 
                                number="01"
                                title="Login / Registrasi"
                                description="Masuk ke sistem menggunakan akun terdaftar. Jika belum memiliki akun, silakan hubungi administrator untuk dibuatkan."
                            />
                            <GuideStep 
                                number="02"
                                title="Pilih Aset"
                                description="Jelajahi daftar ruangan atau kendaraan yang tersedia, lihat detail dan ketersediaannya."
                            />
                             <GuideStep 
                                number="03"
                                title="Ajukan Peminjaman"
                                description="Isi formulir peminjaman dengan lengkap, termasuk tujuan, tanggal, dan waktu penggunaan."
                            />
                             <GuideStep 
                                number="04"
                                title="Tunggu Persetujuan"
                                description="Permintaan Anda akan ditinjau oleh admin. Statusnya dapat dipantau melalui dashboard."
                            />
                        </div>
                    </div>
                </section>
            </main>

            {/* Footer */}
            <footer className="border-t">
                <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-6 text-center text-sm text-muted-foreground">
                    &copy; {new Date().getFullYear()} UNUGHA LEND. Hak Cipta Dilindungi.
                </div>
            </footer>
        </div>
    );
};


const FeatureCard: React.FC<{ icon: React.ReactNode; title: string; description: string; }> = ({ icon, title, description }) => (
    <div className="p-8 bg-background rounded-lg shadow-sm text-center">
        <div className="flex items-center justify-center h-16 w-16 bg-primary/10 rounded-full mx-auto">
            {icon}
        </div>
        <h3 className="mt-6 text-xl font-semibold">{title}</h3>
        <p className="mt-2 text-muted-foreground">{description}</p>
    </div>
);

const GuideStep: React.FC<{ number: string; title: string; description: string; }> = ({ number, title, description }) => (
    <div>
        <h3 className="text-lg font-semibold flex items-center">
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-primary text-primary-foreground mr-4">
                {number}
            </span>
            {title}
        </h3>
        <p className="mt-4 text-muted-foreground">{description}</p>
    </div>
);

export default LandingPage;