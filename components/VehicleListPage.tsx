
import React, { useState, useEffect } from 'react';
import { Asset, AssetType } from '../types';
import { getAssets } from '../services/api';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from './ui/Card';
import { Button } from './ui/Button';
import { Car } from './icons';

interface VehicleListPageProps {
  onBook: (asset: Asset) => void;
}

const VehicleListPage: React.FC<VehicleListPageProps> = ({ onBook }) => {
  const [vehicles, setVehicles] = useState<Asset[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    const fetchVehicles = async () => {
      try {
        setLoading(true);
        const data = await getAssets();
        setVehicles(data.filter(asset => asset.type === AssetType.Vehicle));
      } catch (error) {
        console.error("Failed to fetch vehicles:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchVehicles();
  }, []);

  if (loading) {
    return <div className="text-center py-10">Memuat daftar kendaraan...</div>;
  }

  return (
    <div>
      <h2 className="text-3xl font-bold tracking-tight text-gray-800 mb-6">Peminjaman Kendaraan</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {vehicles.map(vehicle => {
          if (vehicle.type !== AssetType.Vehicle) return null;
          return (
            <Card key={vehicle.id} className="flex flex-col">
              <CardHeader>
                <CardTitle className="flex items-center">
                    <Car className="h-6 w-6 mr-2 text-primary" />
                    {vehicle.name}
                </CardTitle>
                <CardDescription>{vehicle.licensePlate}</CardDescription>
              </CardHeader>
              <CardContent className="flex-grow">
                <p className="text-sm text-muted-foreground">
                    Jenis: {vehicle.vehicleType}
                </p>
              </CardContent>
              <CardFooter>
                <Button className="w-full" onClick={() => onBook(vehicle)}>Pesan Kendaraan</Button>
              </CardFooter>
            </Card>
          );
        })}
      </div>
    </div>
  );
};

export default VehicleListPage;