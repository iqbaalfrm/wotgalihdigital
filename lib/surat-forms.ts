export type SuratFieldType = 'text' | 'textarea' | 'select' | 'date' | 'number' | 'tel';

export type SuratField = {
  name: string;
  label: string;
  type: SuratFieldType;
  required?: boolean;
  placeholder?: string;
  options?: string[];
  full?: boolean;
};

export type SuratItem = {
  id: number;
  kode: string;
  judul: string;
  kategori: string;
  deskripsi: string;
  persyaratan: { title: string; description?: string; required?: boolean }[];
  icon: string;
  url: string;
  detailUrl: string;
  fields: SuratField[];
};

export const SURAT_LIST: SuratItem[] = [
  {
    "id": 1,
    "kode": "keterangan_domisili_penduduk",
    "judul": "Surat Keterangan Domisili Penduduk",
    "kategori": "Surat-surat Keterangan",
    "deskripsi": "Surat yang menerangkan status domisili penduduk tertentu yang diakui oleh Desa/Kelurahan.",
    "persyaratan": [
      {
        "title": "Surat Pengantar RT/RW",
        "description": "Surat Pengantar dari RT/RW setempat yang menerangkan domisili/keperluan pemohon.",
        "required": true
      },
      {
        "title": "Scan KTP",
        "description": "Foto/Scan KTP Elektronik.",
        "required": false
      }
    ],
    "icon": "/neg/modules/surat/keterangan_domisili_penduduk/icon.svg",
    "url": "/citizen/buatsurat/keterangan_domisili_penduduk",
    "fields": [
      {
        "name": "alamat_domisili",
        "label": "Alamat Domisili Saat Ini",
        "type": "textarea",
        "required": true,
        "full": true,
        "placeholder": "RT/RW, Dusun, Desa Wotgalih"
      },
      {
        "name": "lama_tinggal",
        "label": "Lama Tinggal",
        "type": "text",
        "required": true,
        "placeholder": "Contoh: 5 tahun"
      },
      {
        "name": "status_tempat_tinggal",
        "label": "Status Tempat Tinggal",
        "type": "select",
        "required": true,
        "options": [
          "Milik Sendiri",
          "Kontra / Sewa",
          "Numpang Keluarga",
          "Lainnya"
        ]
      },
      {
        "name": "nama_pemilik_rumah",
        "label": "Nama Pemilik Rumah",
        "type": "text",
        "placeholder": "Opsional"
      }
    ],
    "detailUrl": "/layanan-surat/1/surat-keterangan-domisili-penduduk"
  },
  {
    "id": 3,
    "kode": "keterangan_tidak_mampu_anak",
    "judul": "Surat Keterangan Tidak Mampu Anak",
    "kategori": "Surat-surat Keterangan",
    "deskripsi": "Surat yang menerangkan seorang anak berasal dari keluarga yang status ekonominya lemah.",
    "persyaratan": [],
    "icon": "/neg/modules/surat/keterangan_tidak_mampu_anak/icon.svg",
    "url": "/citizen/buatsurat/keterangan_tidak_mampu_anak",
    "fields": [
      {
        "name": "nama_anak",
        "label": "Nama Anak",
        "type": "text",
        "required": true
      },
      {
        "name": "tanggal_lahir_anak",
        "label": "Tanggal Lahir Anak",
        "type": "date",
        "required": true
      },
      {
        "name": "nama_sekolah",
        "label": "Nama Sekolah",
        "type": "text",
        "required": true
      },
      {
        "name": "kelas",
        "label": "Kelas",
        "type": "text",
        "placeholder": "Contoh: 5 SD"
      },
      {
        "name": "nama_orang_tua",
        "label": "Nama Orang Tua / Wali",
        "type": "text",
        "required": true
      },
      {
        "name": "nik_orang_tua",
        "label": "NIK Orang Tua / Wali",
        "type": "text",
        "placeholder": "16 digit"
      }
    ],
    "detailUrl": "/layanan-surat/3/surat-keterangan-tidak-mampu-anak"
  },
  {
    "id": 4,
    "kode": "keterangan_tidak_mampu_pribadi",
    "judul": "Surat Keterangan Tidak Mampu Pribadi",
    "kategori": "Surat-surat Keterangan",
    "deskripsi": "Surat yang menerangkan seorang penduduk dengan status ekonomi lemah.",
    "persyaratan": [],
    "icon": "/neg/modules/surat/keterangan_tidak_mampu_pribadi/icon.svg",
    "url": "/citizen/buatsurat/keterangan_tidak_mampu_pribadi",
    "fields": [
      {
        "name": "pekerjaan",
        "label": "Pekerjaan",
        "type": "text",
        "required": true
      },
      {
        "name": "penghasilan_per_bulan",
        "label": "Penghasilan per Bulan",
        "type": "text",
        "required": true,
        "placeholder": "Contoh: Rp 1.500.000"
      },
      {
        "name": "jumlah_tanggungan",
        "label": "Jumlah Tanggungan",
        "type": "number",
        "required": true,
        "placeholder": "Contoh: 4"
      }
    ],
    "detailUrl": "/layanan-surat/4/surat-keterangan-tidak-mampu-pribadi"
  },
  {
    "id": 5,
    "kode": "keterangan_usaha",
    "judul": "Surat Keterangan Usaha",
    "kategori": "Surat-surat Keterangan",
    "deskripsi": "Surat yang menerangkan seorang penduduk memiliki usaha tertentu di wilayah desa / kelurahan",
    "persyaratan": [
      {
        "title": "Surat Pengantar RT/RW",
        "description": "Surat Pengantar dari RT/RW setempat yang menerangkan domisili/keperluan pemohon.",
        "required": true
      }
    ],
    "icon": "/neg/modules/surat/keterangan_usaha/icon.svg",
    "url": "/citizen/buatsurat/keterangan_usaha",
    "fields": [
      {
        "name": "nama_usaha",
        "label": "Nama Usaha",
        "type": "text",
        "required": true
      },
      {
        "name": "jenis_usaha",
        "label": "Jenis / Bidang Usaha",
        "type": "text",
        "required": true,
        "placeholder": "Contoh: Warung sembako"
      },
      {
        "name": "alamat_usaha",
        "label": "Alamat Usaha",
        "type": "textarea",
        "required": true,
        "full": true,
        "placeholder": "RT/RW, Dusun, Desa Wotgalih"
      },
      {
        "name": "sejak_tahun",
        "label": "Usaha Berdiri Sejak",
        "type": "text",
        "placeholder": "Contoh: 2019"
      },
      {
        "name": "jumlah_karyawan",
        "label": "Jumlah Karyawan",
        "type": "number",
        "placeholder": "Opsional"
      }
    ],
    "detailUrl": "/layanan-surat/5/surat-keterangan-usaha"
  },
  {
    "id": 6,
    "kode": "keterangan_catatan_kepolisian",
    "judul": "Surat Pengantar Surat Keterangan Catatan Kepolisian (SKCK)",
    "kategori": "Surat-surat Pengantar",
    "deskripsi": "Surat yang menerangkan seorang penduduk tidak memiliki catatan kriminal dan berperilaku baik.",
    "persyaratan": [],
    "icon": "/neg/modules/surat/keterangan_catatan_kepolisian/icon.svg",
    "url": "/citizen/buatsurat/keterangan_catatan_kepolisian",
    "fields": [
      {
        "name": "keperluan_skck",
        "label": "Keperluan SKCK",
        "type": "select",
        "required": true,
        "options": [
          "Pekerjaan",
          "Pendidikan",
          "Pendaftaran TNI/Polri",
          "Keperluan Umum"
        ]
      },
      {
        "name": "instansi_tujuan",
        "label": "Instansi Tujuan",
        "type": "text",
        "required": true,
        "placeholder": "Contoh: Polsek Jatinegara"
      },
      {
        "name": "jenis_kelamin",
        "label": "Jenis Kelamin",
        "type": "select",
        "required": true,
        "options": [
          "Laki-laki",
          "Perempuan"
        ]
      },
      {
        "name": "pekerjaan",
        "label": "Pekerjaan",
        "type": "text",
        "placeholder": "Opsional"
      },
      {
        "name": "status_perkawinan",
        "label": "Status Perkawinan",
        "type": "select",
        "options": [
          "Belum Menikah",
          "Menikah",
          "Cerai Hidup",
          "Cerai Mati"
        ]
      }
    ],
    "detailUrl": "/layanan-surat/6/surat-pengantar-surat-keterangan-catatan-kepolisian-skck"
  },
  {
    "id": 13,
    "kode": "keterangan_laporan_kehilangan",
    "judul": "Surat Pengantar Laporan Kehilangan",
    "kategori": "Surat-surat Pengantar",
    "deskripsi": "Surat pengantar untuk mengajukan Laporan Kehilangan ke Kepolisian.",
    "persyaratan": [],
    "icon": "/neg/modules/surat/keterangan_laporan_kehilangan/icon.svg",
    "url": "/citizen/buatsurat/keterangan_laporan_kehilangan",
    "fields": [
      {
        "name": "jenis_barang",
        "label": "Jenis Barang",
        "type": "text",
        "required": true,
        "placeholder": "Contoh: Dokumen / Elektronik"
      },
      {
        "name": "nama_barang",
        "label": "Nama / Merek Barang",
        "type": "text",
        "required": true
      },
      {
        "name": "tempat_kehilangan",
        "label": "Tempat Kehilangan",
        "type": "text",
        "required": true
      },
      {
        "name": "tanggal_kehilangan",
        "label": "Tanggal Kehilangan",
        "type": "date",
        "required": true
      },
      {
        "name": "kronologi",
        "label": "Kronologi Kehilangan",
        "type": "textarea",
        "required": true,
        "full": true,
        "placeholder": "Ceritakan singkat kejadian kehilangan"
      },
      {
        "name": "instansi_tujuan",
        "label": "Laporan Ditujukan Kepada",
        "type": "text",
        "placeholder": "Contoh: Polsek Jatinegara"
      }
    ],
    "detailUrl": "/layanan-surat/13/surat-pengantar-laporan-kehilangan"
  },
  {
    "id": 14,
    "kode": "keterangan_belum_menikah",
    "judul": "Surat Keterangan Belum Menikah",
    "kategori": "Layanan Nikah",
    "deskripsi": "Surat resmi yang menyatakan seseorang belum pernah menikah sampai saat ini.",
    "persyaratan": [],
    "icon": "/neg/modules/surat/keterangan_belum_menikah/icon.svg",
    "url": "/citizen/buatsurat/keterangan_belum_menikah",
    "fields": [
      {
        "name": "jenis_kelamin",
        "label": "Jenis Kelamin",
        "type": "select",
        "required": true,
        "options": [
          "Laki-laki",
          "Perempuan"
        ]
      },
      {
        "name": "tempat_lahir",
        "label": "Tempat Lahir",
        "type": "text",
        "required": true
      },
      {
        "name": "tanggal_lahir",
        "label": "Tanggal Lahir",
        "type": "date",
        "required": true
      },
      {
        "name": "nama_orang_tua",
        "label": "Nama Orang Tua",
        "type": "text",
        "required": true
      },
      {
        "name": "pekerjaan",
        "label": "Pekerjaan",
        "type": "text",
        "placeholder": "Opsional"
      }
    ],
    "detailUrl": "/layanan-surat/14/surat-keterangan-belum-menikah"
  },
  {
    "id": 425,
    "kode": "keterangan_kematian",
    "judul": "Surat Keterangan Kematian",
    "kategori": "Surat-surat Keterangan",
    "deskripsi": "Surat yang menjelaskan bahwa seorang penduduk telah meninggal dunia dan dikonfirmasi oleh Pemerintah Desa/Kelurahan guna pembuatan Akta Kematian di Disdukcapil.",
    "persyaratan": [
      {
        "title": "Scan KTP Saksi 1",
        "description": "Scan / Foto KTP dari Saksi Pertama",
        "required": true
      },
      {
        "title": "Scan KTP Saksi 2",
        "description": "Scan / Foto KTP dari Saksi Pertama",
        "required": true
      }
    ],
    "icon": "/neg/modules/surat/keterangan_kematian/icon.svg",
    "url": "/citizen/buatsurat/keterangan_kematian",
    "fields": [
      {
        "name": "nama_almarhum",
        "label": "Nama Almarhum / Almarhumah",
        "type": "text",
        "required": true
      },
      {
        "name": "jenis_kelamin",
        "label": "Jenis Kelamin",
        "type": "select",
        "required": true,
        "options": [
          "Laki-laki",
          "Perempuan"
        ]
      },
      {
        "name": "tanggal_lahir",
        "label": "Tanggal Lahir",
        "type": "date",
        "required": true
      },
      {
        "name": "tanggal_meninggal",
        "label": "Tanggal Meninggal",
        "type": "date",
        "required": true
      },
      {
        "name": "tempat_meninggal",
        "label": "Tempat Meninggal",
        "type": "text",
        "required": true
      },
      {
        "name": "sebab_meninggal",
        "label": "Sebab Meninggal",
        "type": "text",
        "required": true,
        "placeholder": "Contoh: Sakit / Usia"
      },
      {
        "name": "hubungan_pelapor",
        "label": "Hubungan dengan Pelapor",
        "type": "select",
        "required": true,
        "options": [
          "Suami / Istri",
          "Anak",
          "Orang Tua",
          "Keluarga",
          "Lainnya"
        ]
      }
    ],
    "detailUrl": "/layanan-surat/425/surat-keterangan-kematian"
  },
  {
    "id": 765,
    "kode": "keterangan_kelahiran",
    "judul": "Surat Keterangan Kelahiran",
    "kategori": "Surat-surat Keterangan",
    "deskripsi": "Surat yang menjelaskan bahwa seorang penduduk telah meninggal dunia dan dikonfirmasi oleh Pemerintah Desa/Kelurahan guna pembuatan Akta Kelahiran di Disdukcapil.",
    "persyaratan": [],
    "icon": "/neg/modules/surat/keterangan_kelahiran/icon.svg",
    "url": "/citizen/buatsurat/keterangan_kelahiran",
    "fields": [
      {
        "name": "nama_anak",
        "label": "Nama Anak",
        "type": "text",
        "required": true
      },
      {
        "name": "jenis_kelamin",
        "label": "Jenis Kelamin",
        "type": "select",
        "required": true,
        "options": [
          "Laki-laki",
          "Perempuan"
        ]
      },
      {
        "name": "tempat_lahir",
        "label": "Tempat Lahir",
        "type": "text",
        "required": true
      },
      {
        "name": "tanggal_lahir",
        "label": "Tanggal Lahir",
        "type": "date",
        "required": true
      },
      {
        "name": "anak_ke",
        "label": "Anak Ke-",
        "type": "number",
        "required": true
      },
      {
        "name": "nama_ayah",
        "label": "Nama Ayah",
        "type": "text",
        "required": true
      },
      {
        "name": "nama_ibu",
        "label": "Nama Ibu",
        "type": "text",
        "required": true
      }
    ],
    "detailUrl": "/layanan-surat/765/surat-keterangan-kelahiran"
  },
  {
    "id": 1380,
    "kode": "format_sendiri_1380",
    "judul": "Surat Keterangan Penghasilan",
    "kategori": "Surat-surat Keterangan",
    "deskripsi": "Surat yang menerangkan penghasilan seorang penduduk dan dikeluarkan oleh Pemerintah Desa. Biasanya digunakan sebagai syarat untuk mendapatkan Subsidi Pemerintah ataupun Beasiswa Pendidikan.",
    "persyaratan": [],
    "icon": "/neg/modules/surat/format_sendiri/icon.svg",
    "url": "/citizen/buatsurat/format_sendiri/1380",
    "fields": [
      {
        "name": "pekerjaan",
        "label": "Pekerjaan",
        "type": "text",
        "required": true
      },
      {
        "name": "nama_instansi",
        "label": "Nama Instansi / Tempat Kerja",
        "type": "text",
        "placeholder": "Opsional"
      },
      {
        "name": "penghasilan_per_bulan",
        "label": "Penghasilan per Bulan",
        "type": "text",
        "required": true,
        "placeholder": "Contoh: Rp 2.000.000"
      },
      {
        "name": "jumlah_tanggungan",
        "label": "Jumlah Tanggungan",
        "type": "number",
        "required": true
      }
    ],
    "detailUrl": "/layanan-surat/1380/surat-keterangan-penghasilan"
  }
];

export function getSuratBySlug(slug: string[]): SuratItem | undefined {
  const path = '/citizen/buatsurat/' + slug.join('/');
  return SURAT_LIST.find((s) => s.url === path || s.kode === slug.join('/'));
}

export function getSuratById(id: number): SuratItem | undefined {
  return SURAT_LIST.find((s) => s.id === id);
}
