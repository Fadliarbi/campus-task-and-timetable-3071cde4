import type { AppData, Task } from "./types";

function dateKey(d: Date) {
  const p = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

/** Contoh data. Semua tanggal dihitung relatif dari `now` supaya demo selalu terasa baru. */
export function createSeed(now: Date): AppData {
  const at = (days: number, h: number, m = 0) => {
    const d = new Date(now);
    d.setDate(d.getDate() + days);
    d.setHours(h, m, 0, 0);
    return d.toISOString();
  };
  const inHours = (h: number) => new Date(now.getTime() + h * 3_600_000).toISOString();

  const t = (
    id: string,
    userId: string,
    courseId: string,
    title: string,
    note: string,
    due: string,
    priority: Task["priority"],
    status: Task["status"],
  ): Task => ({ id, userId, courseId, title, note, due, priority, status, remind: true });

  return {
    users: [
      { id: "u-admin", name: "Ratna Wulandari", email: "admin@kuliahku.id", password: "admin123", role: "admin", nim: "-", prodi: "Akademik", semester: 0, active: true },
      { id: "u-fadli", name: "Fadli Arbi", email: "fadli@kuliahku.id", password: "mahasiswa123", role: "mahasiswa", nim: "2301104021", prodi: "Teknik Informatika", semester: 4, active: true },
      { id: "u-nadia", name: "Nadia Putri", email: "nadia@kuliahku.id", password: "mahasiswa123", role: "mahasiswa", nim: "2301104008", prodi: "Teknik Informatika", semester: 4, active: true },
      { id: "u-rizky", name: "Rizky Pratama", email: "rizky@kuliahku.id", password: "mahasiswa123", role: "mahasiswa", nim: "2301104015", prodi: "Teknik Informatika", semester: 4, active: true },
      { id: "u-salsa", name: "Salsabila Azzahra", email: "salsa@kuliahku.id", password: "mahasiswa123", role: "mahasiswa", nim: "2301104030", prodi: "Sistem Informasi", semester: 4, active: true },
      { id: "u-dimas", name: "Dimas Saputra", email: "dimas@kuliahku.id", password: "mahasiswa123", role: "mahasiswa", nim: "2301104044", prodi: "Sistem Informasi", semester: 2, active: false },
    ],
    courses: [
      { id: "c-web", code: "IF401", name: "Pemrograman Web", lecturer: "Dr. Andi Wijaya", sks: 3, color: 1 },
      { id: "c-bd", code: "IF402", name: "Basis Data Lanjut", lecturer: "Sri Hartati, M.Kom", sks: 3, color: 2 },
      { id: "c-rpl", code: "IF403", name: "Rekayasa Perangkat Lunak", lecturer: "Budi Santoso, M.T", sks: 3, color: 3 },
      { id: "c-jar", code: "IF404", name: "Jaringan Komputer", lecturer: "Yoga Permana, M.Kom", sks: 2, color: 4 },
      { id: "c-ai", code: "IF405", name: "Kecerdasan Buatan", lecturer: "Dr. Maya Lestari", sks: 3, color: 5 },
      { id: "c-imk", code: "IF406", name: "Interaksi Manusia & Komputer", lecturer: "Putri Anggraini, M.Ds", sks: 2, color: 6 },
    ],
    sessions: [
      { id: "s1", courseId: "c-web", day: 1, start: "08:00", end: "10:30", room: "Lab Komputer 2" },
      { id: "s2", courseId: "c-ai", day: 1, start: "13:00", end: "15:30", room: "Ruang B.204" },
      { id: "s3", courseId: "c-bd", day: 2, start: "09:00", end: "11:30", room: "Lab Basis Data" },
      { id: "s4", courseId: "c-imk", day: 2, start: "14:00", end: "15:40", room: "Ruang A.101" },
      { id: "s5", courseId: "c-rpl", day: 3, start: "08:00", end: "10:30", room: "Ruang B.301" },
      { id: "s6", courseId: "c-jar", day: 3, start: "11:00", end: "12:40", room: "Lab Jaringan" },
      { id: "s7", courseId: "c-web", day: 4, start: "10:00", end: "12:30", room: "Lab Komputer 2" },
      { id: "s8", courseId: "c-ai", day: 4, start: "14:00", end: "16:30", room: "Ruang B.204" },
      { id: "s9", courseId: "c-bd", day: 5, start: "08:00", end: "10:30", room: "Lab Basis Data" },
      { id: "s10", courseId: "c-rpl", day: 5, start: "13:30", end: "16:00", room: "Ruang B.301" },
    ],
    tasks: [
      t("t1", "u-fadli", "c-web", "Landing page responsif", "Kumpulkan tautan repositori dan tangkapan layar.", inHours(5), "tinggi", "doing"),
      t("t2", "u-fadli", "c-bd", "Laporan normalisasi 3NF", "Studi kasus toko buku, minimal 8 tabel.", at(1, 23, 59), "tinggi", "todo"),
      t("t3", "u-fadli", "c-rpl", "Diagram use case & activity", "Kerja kelompok bersama Nadia dan Rizky.", at(2, 16), "sedang", "doing"),
      t("t4", "u-fadli", "c-ai", "Kuis algoritma A*", "Pelajari heuristik dan contoh soal bab 4.", at(4, 9), "sedang", "todo"),
      t("t5", "u-fadli", "c-jar", "Praktikum subnetting", "Lembar kerja modul 5.", at(-1, 17), "tinggi", "todo"),
      t("t6", "u-fadli", "c-imk", "Wireframe aplikasi kantin", "Minimal 6 layar di Figma.", at(6, 20), "rendah", "todo"),
      t("t7", "u-fadli", "c-web", "Kuis CSS Grid", "", at(-3, 10), "sedang", "done"),
      t("t8", "u-fadli", "c-bd", "Tugas ERD perpustakaan", "", at(-5, 23, 59), "sedang", "done"),
      t("t9", "u-fadli", "c-ai", "Ringkasan jurnal machine learning", "Dua halaman, format IEEE.", at(9, 12), "rendah", "todo"),
      t("t10", "u-fadli", "c-rpl", "Presentasi dokumen SRS", "", at(-2, 8), "tinggi", "done"),
      t("t11", "u-nadia", "c-web", "Landing page responsif", "", at(0, 23), "tinggi", "done"),
      t("t12", "u-nadia", "c-rpl", "Diagram use case & activity", "", at(2, 16), "sedang", "doing"),
      t("t13", "u-nadia", "c-ai", "Kuis algoritma A*", "", at(4, 9), "sedang", "todo"),
      t("t14", "u-nadia", "c-bd", "Laporan normalisasi 3NF", "", at(1, 23, 59), "tinggi", "done"),
      t("t15", "u-rizky", "c-jar", "Praktikum subnetting", "", at(-1, 17), "tinggi", "todo"),
      t("t16", "u-rizky", "c-web", "Landing page responsif", "", at(-1, 23), "tinggi", "todo"),
      t("t17", "u-rizky", "c-rpl", "Diagram use case & activity", "", at(2, 16), "sedang", "todo"),
      t("t18", "u-salsa", "c-imk", "Wireframe aplikasi kantin", "", at(6, 20), "rendah", "doing"),
      t("t19", "u-salsa", "c-bd", "Laporan normalisasi 3NF", "", at(1, 23, 59), "tinggi", "done"),
      t("t20", "u-salsa", "c-ai", "Ringkasan jurnal machine learning", "", at(9, 12), "rendah", "done"),
    ],
    announcements: [
      { id: "a1", title: "Jadwal UAS semester genap sudah terbit", body: "UAS berlangsung dua minggu lagi. Periksa ruang dan jam ujian di papan pengumuman prodi.", date: at(-1, 9), pinned: true },
      { id: "a2", title: "Kelas Jaringan Komputer pindah ruang", body: "Mulai minggu ini praktikum dipindah ke Lab Jaringan lantai 3.", date: at(-2, 14), pinned: false },
      { id: "a3", title: "Pendaftaran asisten praktikum dibuka", body: "Terbuka untuk mahasiswa semester 4 ke atas dengan IPK minimal 3,25.", date: at(-4, 10), pinned: false },
    ],
    focus: [50, 25, 75, 0, 100, 50].map((minutes, i) => {
      const d = new Date(now);
      d.setDate(d.getDate() - (6 - i));
      return { userId: "u-fadli", date: dateKey(d), minutes };
    }),
  };
}

export { dateKey };
