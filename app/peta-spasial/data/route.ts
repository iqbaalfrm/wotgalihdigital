import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

export async function GET() {
  const payload = {
    pengaturan: {
      center_lat: -8.2683,
      center_lng: 113.3186,
      zoom: 14,
      nama_desa: 'Desa Wotgalih',
      tahun: 2026,
    },
    map_data_url: null,
    dusun: [
      {
        id: 'wanarata',
        nama: 'Dukuh Wanarata',
        warna: '#0f766e',
        lat: -8.2645,
        lng: 113.3215,
        jumlah_warga: 593,
        jumlah_kk: 133,
        laki_laki: 387,
        perempuan: 206,
      },
      {
        id: 'krajan',
        nama: 'Dukuh Krajan',
        warna: '#0ea5e9',
        lat: -8.2683,
        lng: 113.3186,
        jumlah_warga: 409,
        jumlah_kk: 133,
        laki_laki: 215,
        perempuan: 194,
      },
      {
        id: 'karangsari',
        nama: 'Dukuh Karangsari',
        warna: '#f59e0b',
        lat: -8.2718,
        lng: 113.3145,
        jumlah_warga: 210,
        jumlah_kk: 64,
        laki_laki: 108,
        perempuan: 102,
      },
      {
        id: 'luadi',
        nama: 'Dukuh Luadi',
        warna: '#8b5cf6',
        lat: -8.2662,
        lng: 113.3128,
        jumlah_warga: 50,
        jumlah_kk: 16,
        laki_laki: 23,
        perempuan: 27,
      },
    ],
    bidang: [
      {
        id: 'dukuh-wanarata',
        nama: 'Dukuh Wanarata (593 Warga)',
        kategori: 'Wilayah Dukuh',
        icon: 'public',
        warna: '#0f766e',
        lat: -8.2645,
        lng: 113.3215,
        dusun: 'Dukuh Wanarata',
        alamat: 'Dukuh Wanarata, Desa Wotgalih',
        keterangan:
          'Total Warga: 593 jiwa (387 Laki-laki, 206 Perempuan) | 133 KK | Wajib Pilih (>17 Th): 420 | Petani/Pekebun: 156',
      },
      {
        id: 'dukuh-krajan',
        nama: 'Dukuh Krajan (409 Warga)',
        kategori: 'Wilayah Dukuh',
        icon: 'public',
        warna: '#0ea5e9',
        lat: -8.2683,
        lng: 113.3186,
        dusun: 'Dukuh Krajan',
        alamat: 'Dukuh Krajan, Desa Wotgalih',
        keterangan:
          'Total Warga: 409 jiwa (215 Laki-laki, 194 Perempuan) | 133 KK | Wajib Pilih (>17 Th): 350 | Petani/Pekebun: 96',
      },
      {
        id: 'dukuh-karangsari',
        nama: 'Dukuh Karangsari (210 Warga)',
        kategori: 'Wilayah Dukuh',
        icon: 'public',
        warna: '#f59e0b',
        lat: -8.2718,
        lng: 113.3145,
        dusun: 'Dukuh Karangsari',
        alamat: 'Dukuh Karangsari, Desa Wotgalih',
        keterangan:
          'Total Warga: 210 jiwa (108 Laki-laki, 102 Perempuan) | 64 KK | Wajib Pilih (>17 Th): 208 | Bansos: 2, PKH: 2',
      },
      {
        id: 'dukuh-luadi',
        nama: 'Dukuh Luadi (50 Warga)',
        kategori: 'Wilayah Dukuh',
        icon: 'public',
        warna: '#8b5cf6',
        lat: -8.2662,
        lng: 113.3128,
        dusun: 'Dukuh Luadi',
        alamat: 'Dukuh Luadi, Desa Wotgalih',
        keterangan:
          'Total Warga: 50 jiwa (23 Laki-laki, 27 Perempuan) | 16 KK | Wajib Pilih (>17 Th): 50 | Petani/Pekebun: 11',
      },
    ],
  };

  return NextResponse.json(payload);
}
