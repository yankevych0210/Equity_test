export type TaskStatus = 'pending' | 'active' | 'done';

export interface Task {
  id: string;
  title: string;
  status: TaskStatus;
  slotId: string; // The time slot this task belongs to
  startTime?: string; // ISO string when the task became active
  completedTime?: string; // ISO string when the task was marked done
  createdAt: string;
}

export interface Slot {
  id: string;
  startTime: string; // e.g. "09:00"
  endTime: string;   // e.g. "09:15"
}

export interface UpdateTaskPayload {
  id: string;
  changes: Partial<Task>;
}
