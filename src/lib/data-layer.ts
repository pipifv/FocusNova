import { db, generateId } from "./db";
import type { ProjectRow, TimeRecordRow, NoteRow, DeadlineRow, StatsCard } from "@/types";

export const projectRepo = {
  getAll: () => db.projects.orderBy("sortOrder").toArray(),
  getById: (id: string) => db.projects.get(id),
  getActive: () => db.projects.filter(p => !p.deletedAt && !p.isArchived).sortBy("sortOrder"),
  getTrash: () => db.projects.filter(p => !!p.deletedAt).toArray(),

  async create(data: Partial<ProjectRow>): Promise<string> {
    const id = generateId(); const now = new Date().toISOString();
    await db.projects.add({
      id, parentId: data.parentId ?? null, name: data.name ?? "新项目",
      description: data.description ?? "", color: data.color ?? "#6366F1",
      icon: data.icon ?? "circle", isArchived: false, sortOrder: data.sortOrder ?? 0,
      planetPreset: data.planetPreset ?? "MERCURY", planetColor: data.planetColor ?? data.color ?? "#6366F1",
      totalFocusSeconds: 0, pomodoroPresets: data.pomodoroPresets ?? [],
      deletedAt: null, createdAt: now, updatedAt: now,
    });
    return id;
  },

  async update(id: string, data: Partial<ProjectRow>): Promise<void> {
    await db.projects.update(id, { ...data, updatedAt: new Date().toISOString() });
  },

  async softDelete(id: string): Promise<void> {
    const project = await db.projects.get(id);
    if (!project) return;
    const children = await db.projects.filter(p => p.parentId === id && !p.deletedAt).toArray();
    const now = new Date().toISOString();
    // Merge subproject focus time into parent if this is a child
    if (project.parentId) {
      const parent = await db.projects.get(project.parentId);
      if (parent && !parent.deletedAt) {
        await db.projects.update(project.parentId, {
          totalFocusSeconds: parent.totalFocusSeconds + project.totalFocusSeconds,
          updatedAt: now,
        });
      }
    }
    await db.projects.update(id, { deletedAt: now, updatedAt: now });
    for (const child of children) await db.projects.update(child.id, { deletedAt: now, updatedAt: now });
  },

  async restore(id: string): Promise<void> {
    await db.projects.update(id, { deletedAt: null, updatedAt: new Date().toISOString() });
  },

  async permanentDelete(id: string): Promise<void> {
    await db.projects.delete(id);
    await db.timeRecords.where("projectId").equals(id).delete();
  },

  async reorder(items: { id: string; sortOrder: number }[]): Promise<void> {
    await db.transaction("rw", db.projects, async () => {
      for (const item of items) await db.projects.update(item.id, { sortOrder: item.sortOrder, updatedAt: new Date().toISOString() });
    });
  },

  async addFocusTime(projectId: string, seconds: number): Promise<void> {
    const project = await db.projects.get(projectId);
    if (!project) return;
    const current = project.totalFocusSeconds + seconds;
    if (project.parentId) {
      const parent = await db.projects.get(project.parentId);
      if (parent && !parent.deletedAt) await db.projects.update(project.parentId, { totalFocusSeconds: parent.totalFocusSeconds + seconds, updatedAt: new Date().toISOString() });
    }
    await db.projects.update(projectId, { totalFocusSeconds: current, updatedAt: new Date().toISOString() });
  },
};

export const timeRecordRepo = {
  getAll: (filters?: { projectId?: string; startDate?: string; endDate?: string }) => {
    let collection = db.timeRecords.orderBy("startTime");
    if (filters?.projectId) collection = collection.filter(r => r.projectId === filters.projectId);
    return collection.toArray().then(records => {
      if (filters?.startDate) records = records.filter(r => r.startTime >= filters.startDate!);
      if (filters?.endDate) records = records.filter(r => r.startTime <= filters.endDate!);
      return records;
    });
  },
  async create(data: Omit<TimeRecordRow, "id" | "createdAt">): Promise<string> {
    const id = generateId();
    await db.timeRecords.add({ ...data, id, createdAt: new Date().toISOString() });
    return id;
  },
  async delete(id: string): Promise<void> { await db.timeRecords.delete(id); },
  async getStats(): Promise<StatsCard> {
    const all = await db.timeRecords.toArray();
    const now = new Date();
    const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate()).toISOString();
    const weekStart = new Date(now.getFullYear(), now.getMonth(), now.getDate() - ((now.getDay() + 6) % 7)).toISOString();
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1).toISOString();
    const today = all.filter(r => r.startTime >= todayStart).reduce((s, r) => s + r.duration, 0);
    const week = all.filter(r => r.startTime >= weekStart).reduce((s, r) => s + r.duration, 0);
    const month = all.filter(r => r.startTime >= monthStart).reduce((s, r) => s + r.duration, 0);
    const longestSession = all.reduce((max, r) => Math.max(max, r.duration), 0);
    const dates = new Set(all.map(r => r.startTime.slice(0, 10)));
    let streak = 0, check = new Date();
    if (!dates.has(check.toISOString().slice(0, 10))) check = new Date(check.getTime() - 86400000);
    while (dates.has(check.toISOString().slice(0, 10))) { streak++; check = new Date(check.getTime() - 86400000); }
    return { today, week, month, streak, longestSession };
  },
};

export const noteRepo = {
  getByDate: (date: string) => db.notes.where("date").equals(date).first(),
  getAllDates: () => db.notes.orderBy("date").toArray(),
  async upsert(date: string, data: Partial<NoteRow>): Promise<void> {
    const existing = await db.notes.where("date").equals(date).first();
    const now = new Date().toISOString();
    if (existing) await db.notes.update(existing.id, { ...data, updatedAt: now });
    else await db.notes.add({ id: generateId(), date, content: data.content ?? "", mood: data.mood ?? null, createdAt: now, updatedAt: now });
  },
  async delete(date: string): Promise<void> { await db.notes.where("date").equals(date).delete(); },
};

export const deadlineRepo = {
  getAll: (status?: "active" | "completed") => {
    let c = db.deadlines.orderBy("dueDate");
    if (status === "active") c = c.filter(d => !d.isCompleted);
    if (status === "completed") c = c.filter(d => d.isCompleted);
    return c.toArray();
  },
  async create(data: Omit<DeadlineRow, "id" | "createdAt" | "updatedAt">): Promise<string> {
    const id = generateId(); const now = new Date().toISOString();
    await db.deadlines.add({ ...data, id, createdAt: now, updatedAt: now });
    return id;
  },
  async update(id: string, data: Partial<DeadlineRow>): Promise<void> { await db.deadlines.update(id, { ...data, updatedAt: new Date().toISOString() }); },
  async delete(id: string): Promise<void> { await db.deadlines.delete(id); },
  async complete(id: string): Promise<void> { await db.deadlines.update(id, { isCompleted: true, updatedAt: new Date().toISOString() }); },
};
