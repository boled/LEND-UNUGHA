
import React, { useState, useEffect } from 'react';
import { Asset, AssetType } from '../types';
import { getAssets } from '../services/api';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from './ui/Card';
import { Button } from './ui/Button';
import { Building, Users } from './icons';

interface RoomListPageProps {
  onBook: (asset: Asset) => void;
}

const RoomListPage: React.FC<RoomListPageProps> = ({ onBook }) => {
  const [rooms, setRooms] = useState<Asset[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    const fetchRooms = async () => {
      try {
        setLoading(true);
        const data = await getAssets();
        setRooms(data.filter(asset => asset.type === AssetType.Room));
      } catch (error) {
        console.error("Failed to fetch rooms:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchRooms();
  }, []);

  if (loading) {
    return <div className="text-center py-10">Memuat daftar ruangan...</div>;
  }

  return (
    <div>
      <h2 className="text-3xl font-bold tracking-tight text-gray-800 mb-6">Peminjaman Ruangan</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {rooms.map(room => {
          if (room.type !== AssetType.Room) return null;
          return (
            <Card key={room.id} className="flex flex-col">
              <CardHeader>
                <CardTitle className="flex items-center">
                    <Building className="h-6 w-6 mr-2 text-primary" />
                    {room.name}
                </CardTitle>
                <CardDescription>{room.location}</CardDescription>
              </CardHeader>
              <CardContent className="flex-grow">
                <div className="flex items-center text-sm text-muted-foreground">
                    <Users className="h-4 w-4 mr-2" />
                    Kapasitas: {room.capacity} orang
                </div>
              </CardContent>
              <CardFooter>
                <Button className="w-full" onClick={() => onBook(room)}>Pesan Ruangan</Button>
              </CardFooter>
            </Card>
          );
        })}
      </div>
    </div>
  );
};

export default RoomListPage;