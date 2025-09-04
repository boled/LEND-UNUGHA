import { Booking } from '../types';
import * as XLSX from 'xlsx';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { formatDate } from './utils';

// Function to export booking data to an Excel file
export const exportToExcel = (bookings: Booking[], fileName: string = 'Daftar_Peminjaman_UNUGHA') => {
  const worksheetData = bookings.map(booking => ({
    'ID Peminjaman': booking.id,
    'Nama Aset': booking.assetName,
    'Tipe Aset': booking.assetType,
    'Peminjam': booking.userName,
    'Tujuan': booking.purpose,
    'Tanggal Mulai': formatDate(booking.startDate),
    'Jam Mulai': booking.startTime,
    'Tanggal Selesai': formatDate(booking.endDate),
    'Jam Selesai': booking.endTime,
    'Status': booking.status,
  }));

  const worksheet = XLSX.utils.json_to_sheet(worksheetData);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Peminjaman');

  // Auto-fit columns
  const cols = Object.keys(worksheetData[0] || {});
  const colWidths = cols.map(col => ({
    wch: Math.max(...worksheetData.map(row => (row[col as keyof typeof row] || '').toString().length), col.length)
  }));
  worksheet['!cols'] = colWidths;

  XLSX.writeFile(workbook, `${fileName}.xlsx`);
};


// Function to export the booking table to a PDF file
export const exportTableToPdf = (bookings: Booking[], fileName: string = 'Daftar_Peminjaman_UNUGHA') => {
  const doc = new jsPDF();
  
  doc.text('Daftar Peminjaman Aset - UNUGHA Cilacap', 14, 20);
  doc.setFontSize(10);
  doc.text(`Dokumen dibuat pada: ${formatDate(new Date())}`, 14, 25);

  autoTable(doc, {
    startY: 30,
    head: [['Nama Aset', 'Peminjam', 'Waktu Peminjaman', 'Tujuan', 'Status']],
    body: bookings.map(b => [
        b.assetName,
        b.userName,
         b.startDate.toDateString() === b.endDate.toDateString() 
            ? `${formatDate(b.startDate)} \n(${b.startTime} - ${b.endTime})`
            : `${formatDate(b.startDate)} (${b.startTime}) - \n${formatDate(b.endDate)} (${b.endTime})`,
        b.purpose,
        b.status
    ]),
    theme: 'grid',
    headStyles: { fillColor: [22, 160, 133] },
    styles: { cellPadding: 2, fontSize: 8 },
  });

  doc.save(`${fileName}.pdf`);
};

// Function to generate a formal PDF letter for a single approved booking
export const exportBookingLetterToPdf = (booking: Booking) => {
    const doc = new jsPDF();
    
    // Header
    doc.setFontSize(16);
    doc.setFont('helvetica', 'bold');
    doc.text('SURAT PERSETUJUAN PEMINJAMAN ASET', doc.internal.pageSize.getWidth() / 2, 20, { align: 'center' });
    doc.setLineWidth(0.5);
    doc.line(20, 25, 190, 25);
    
    // Letter Number
    doc.setFontSize(12);
    doc.setFont('helvetica', 'normal');
    doc.text(`Nomor: ${booking.id.substring(8)}/UNUGHA/PEMINJAMAN/${new Date().getFullYear()}`, 20, 35);
    
    // Body
    doc.text('Dengan ini, Sekretariat dan Manajemen Aset Universitas Nahdlatul Ulama Al Ghazali (UNUGHA) Cilacap menyatakan bahwa peminjaman aset berikut ini telah disetujui:', 20, 50, { maxWidth: 170 });
    
    // Booking Details
    const details = [
        ['Nama Peminjam', `: ${booking.userName}`],
        ['Aset yang Dipinjam', `: ${booking.assetName} (${booking.assetType})`],
        ['Tujuan Peminjaman', `: ${booking.purpose}`],
        ['Waktu Mulai', `: ${formatDate(booking.startDate)}, Pukul ${booking.startTime}`],
        ['Waktu Selesai', `: ${formatDate(booking.endDate)}, Pukul ${booking.endTime}`],
    ];

    autoTable(doc, {
        startY: 65,
        body: details,
        theme: 'plain',
        styles: { cellPadding: 2 },
        columnStyles: {
            0: { fontStyle: 'bold', cellWidth: 50 },
            1: { cellWidth: 'auto' },
        },
    });

    const finalY = (doc as any).lastAutoTable.finalY || 100;

    // Closing statement
    doc.text('Harap menjaga aset yang dipinjam dengan baik dan mengembalikannya sesuai dengan jadwal yang telah ditentukan. Segala kerusakan atau kehilangan menjadi tanggung jawab peminjam.', 20, finalY + 15, { maxWidth: 170 });
    
    // Signature
    const signatureY = finalY + 45;
    doc.text(`Cilacap, ${formatDate(new Date())}`, 130, signatureY);
    doc.text('Menyetujui,', 130, signatureY + 7);
    doc.text('Kepala Bagian Aset', 130, signatureY + 30);
    doc.setFont('helvetica', 'bold');
    doc.text('(______________________)', 130, signatureY + 31);
    
    doc.save(`Surat_Peminjaman_${booking.assetName.replace(/\s/g, '_')}_${booking.userName.replace(/\s/g, '_')}.pdf`);
};