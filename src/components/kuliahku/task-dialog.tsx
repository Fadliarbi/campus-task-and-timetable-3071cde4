import { useEffect, useState, type FormEvent } from "react";
import { format } from "date-fns";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { newId, useMe, useStore } from "@/lib/store";
import { PRIORITY_LABEL, STATUS_LABEL, type Priority, type Task, type TaskStatus } from "@/lib/types";

const toInput = (d: Date) => format(d, "yyyy-MM-dd'T'HH:mm");

export function TaskDialog({
  open,
  onOpenChange,
  task,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  task: Task | null;
}) {
  const { data, update } = useStore();
  const me = useMe();
  const [title, setTitle] = useState("");
  const [note, setNote] = useState("");
  const [courseId, setCourseId] = useState("");
  const [due, setDue] = useState("");
  const [priority, setPriority] = useState<Priority>("sedang");
  const [status, setStatus] = useState<TaskStatus>("todo");
  const [remind, setRemind] = useState(true);

  useEffect(() => {
    if (!open) return;
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    tomorrow.setHours(23, 59, 0, 0);
    setTitle(task?.title ?? "");
    setNote(task?.note ?? "");
    setCourseId(task?.courseId ?? data.courses[0]?.id ?? "");
    setDue(toInput(task ? new Date(task.due) : tomorrow));
    setPriority(task?.priority ?? "sedang");
    setStatus(task?.status ?? "todo");
    setRemind(task?.remind ?? true);
  }, [open, task, data.courses]);

  function submit(e: FormEvent) {
    e.preventDefault();
    const dueDate = new Date(due);
    if (!title.trim() || Number.isNaN(dueDate.getTime())) {
      toast.error("Isi judul dan tenggat tugas terlebih dahulu.");
      return;
    }
    const next: Task = {
      id: task?.id ?? newId(),
      userId: task?.userId ?? me.id,
      courseId,
      title: title.trim(),
      note: note.trim(),
      due: dueDate.toISOString(),
      priority,
      status,
      remind,
    };
    update((d) => ({
      ...d,
      tasks: task ? d.tasks.map((x) => (x.id === task.id ? next : x)) : [next, ...d.tasks],
    }));
    toast.success(task ? "Tugas diperbarui" : "Tugas ditambahkan");
    onOpenChange(false);
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{task ? "Ubah tugas" : "Tugas baru"}</DialogTitle>
          <DialogDescription>Catat tugas beserta tenggatnya agar tidak terlewat.</DialogDescription>
        </DialogHeader>
        <form onSubmit={submit} className="grid gap-4">
          <div className="grid gap-1.5">
            <Label htmlFor="task-title">Judul tugas</Label>
            <Input id="task-title" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Contoh: Laporan praktikum modul 3" maxLength={120} />
          </div>
          <div className="grid gap-1.5">
            <Label htmlFor="task-note">Catatan</Label>
            <Textarea id="task-note" value={note} onChange={(e) => setNote(e.target.value)} rows={2} maxLength={500} />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="grid gap-1.5">
              <Label>Mata kuliah</Label>
              <Select value={courseId} onValueChange={setCourseId}>
                <SelectTrigger aria-label="Mata kuliah"><SelectValue placeholder="Pilih mata kuliah" /></SelectTrigger>
                <SelectContent>
                  {data.courses.map((c) => (
                    <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="grid gap-1.5">
              <Label htmlFor="task-due">Tenggat</Label>
              <Input id="task-due" type="datetime-local" value={due} onChange={(e) => setDue(e.target.value)} />
            </div>
            <div className="grid gap-1.5">
              <Label>Prioritas</Label>
              <Select value={priority} onValueChange={(v) => setPriority(v as Priority)}>
                <SelectTrigger aria-label="Prioritas"><SelectValue /></SelectTrigger>
                <SelectContent>
                  {(Object.keys(PRIORITY_LABEL) as Priority[]).map((p) => (
                    <SelectItem key={p} value={p}>{PRIORITY_LABEL[p]}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="grid gap-1.5">
              <Label>Status</Label>
              <Select value={status} onValueChange={(v) => setStatus(v as TaskStatus)}>
                <SelectTrigger aria-label="Status"><SelectValue /></SelectTrigger>
                <SelectContent>
                  {(Object.keys(STATUS_LABEL) as TaskStatus[]).map((s) => (
                    <SelectItem key={s} value={s}>{STATUS_LABEL[s]}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <label className="flex items-center justify-between gap-3 rounded-xl border px-3 py-2.5 text-sm">
            <span>Ingatkan saya sebelum tenggat</span>
            <Switch checked={remind} onCheckedChange={setRemind} />
          </label>
          <DialogFooter>
            <Button type="button" variant="ghost" onClick={() => onOpenChange(false)}>Batal</Button>
            <Button type="submit">{task ? "Simpan perubahan" : "Tambah tugas"}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
