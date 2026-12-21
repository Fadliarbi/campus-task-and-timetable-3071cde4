export type Role = "admin" | "mahasiswa";
export type TaskStatus = "todo" | "doing" | "done";
export type Priority = "rendah" | "sedang" | "tinggi";

export interface User {
  id: string;
  name: string;
  email: string;
  password: string;
  role: Role;
  nim: string;
  prodi: string;
  semester: number;
  active: boolean;
}

export interface Course {
  id: string;
  code: string;
  name: string;
  lecturer: string;
  sks: number;
  color: number;
}

export interface ClassSession {
  id: string;
  courseId: string;
  /** 1 = Senin ... 6 = Sabtu */
  day: number;
  start: string;
  end: string;
  room: string;
}

export interface Task {
  id: string;
  userId: string;
  courseId: string;
  title: string;
  note: string;
  due: string;
  priority: Priority;
  status: TaskStatus;
  remind: boolean;
}

export interface Announcement {
  id: string;
  title: string;
  body: string;
  date: string;
  pinned: boolean;
}

export interface FocusLog {
  userId: string;
  /** yyyy-MM-dd */
  date: string;
  minutes: number;
}

export interface AppData {
  users: User[];
  courses: Course[];
  sessions: ClassSession[];
  tasks: Task[];
  announcements: Announcement[];
  focus: FocusLog[];
}

export const DAY_NAMES = ["Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"] as const;

export const STATUS_LABEL: Record<TaskStatus, string> = {
  todo: "Belum dikerjakan",
  doing: "Sedang dikerjakan",
  done: "Selesai",
};

export const PRIORITY_LABEL: Record<Priority, string> = {
  rendah: "Rendah",
  sedang: "Sedang",
  tinggi: "Tinggi",
};
