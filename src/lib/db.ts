import Dexie, { type EntityTable } from "dexie";
import type { ProjectRow, TimeRecordRow, NoteRow, DeadlineRow } from "@/types";

export class MindNovaDB extends Dexie {
  projects!: EntityTable<ProjectRow, "id">;
  timeRecords!: EntityTable<TimeRecordRow, "id">;
  notes!: EntityTable<NoteRow, "id">;
  deadlines!: EntityTable<DeadlineRow, "id">;

  constructor() {
    super("MindNovaDB");
    this.version(1).stores({
      projects: "id, parentId, isArchived, deletedAt, sortOrder, createdAt",
      timeRecords: "id, projectId, startTime, isManual, mode",
      notes: "id, date",
      deadlines: "id, projectId, dueDate, isCompleted",
    });
  }
}

export const db = new MindNovaDB();
export function generateId(): string { return crypto.randomUUID(); }
