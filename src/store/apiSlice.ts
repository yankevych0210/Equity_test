import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import type { Task, UpdateTaskPayload } from '../types';

const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));
const STORAGE_KEY = 'tumli_tasks';

const loadTasks = (): Task[] => {
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    if (data) {
      return JSON.parse(data);
    }
  } catch (e) {
    console.error('Failed to load tasks', e);
  }

  return [
    {
      id: '1',
      title: 'Morning Sync',
      status: 'done',
      slotId: '09:00',
      startTime: new Date(Date.now() - 3600000).toISOString(),
      completedTime: new Date(Date.now() - 1800000).toISOString(),
      createdAt: new Date(Date.now() - 86400000).toISOString(),
    },
    {
      id: '2',
      title: 'Feature Development',
      status: 'active',
      slotId: '10:30',
      startTime: new Date(Date.now() - 900000).toISOString(),
      createdAt: new Date().toISOString(),
    },
    {
      id: '3',
      title: 'Code Review',
      status: 'pending',
      slotId: '14:15',
      createdAt: new Date().toISOString(),
    }
  ];
};

const saveTasks = (tasks: Task[]) => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
  } catch (e) {
    console.error('Failed to save tasks', e);
  }
};

let mockTasks: Task[] = loadTasks();

export const apiSlice = createApi({
  reducerPath: 'api',
  baseQuery: fetchBaseQuery({ baseUrl: '/' }),
  tagTypes: ['Task'],
  endpoints: (builder) => ({
    getTasks: builder.query<Task[], void>({
      queryFn: async () => {
        await delay(500);
        return { data: [...mockTasks] };
      },
      providesTags: ['Task'],
    }),
    addTask: builder.mutation<Task, Omit<Task, 'id' | 'createdAt'>>({
      queryFn: async (newTask) => {
        await delay(500);
        const task: Task = {
          ...newTask,
          id: Math.random().toString(36).substring(2, 9),
          createdAt: new Date().toISOString(),
        };
        mockTasks.push(task);
        saveTasks(mockTasks);
        return { data: task };
      },
      invalidatesTags: ['Task'],
    }),
    updateTask: builder.mutation<Task, UpdateTaskPayload>({
      queryFn: async ({ id, changes }) => {
        await delay(600);

        if (changes.status && Math.random() < 0.2) {
          return {
            error: {
              status: 409,
              statusText: 'Conflict',
              data: { message: 'Sync error: Data changed on server' }
            }
          };
        }

        const index = mockTasks.findIndex((t) => t.id === id);
        if (index !== -1) {
          mockTasks[index] = { ...mockTasks[index], ...changes };

          if (changes.status === 'active' && !mockTasks[index].startTime) {
            mockTasks[index].startTime = new Date().toISOString();
          }
          if (changes.status === 'done') {
            mockTasks[index].completedTime = new Date().toISOString();
          }

          saveTasks(mockTasks);
          return { data: mockTasks[index] };
        }
        return { error: { status: 404, statusText: 'Not Found', data: 'Task not found' } };
      },
      async onQueryStarted({ id, changes }, { dispatch, queryFulfilled }) {
        const patchResult = dispatch(
          apiSlice.util.updateQueryData('getTasks', undefined, (draft) => {
            const task = draft.find((t) => t.id === id);
            if (task) {
              Object.assign(task, changes);
              if (changes.status === 'active' && !task.startTime) {
                task.startTime = new Date().toISOString();
              }
              if (changes.status === 'done' && task.status !== 'done') {
                task.completedTime = new Date().toISOString();
              }
            }
          })
        );
        try {
          await queryFulfilled;
        } catch {
          patchResult.undo();
        }
      },
    }),
    deleteTask: builder.mutation<string, string>({
      queryFn: async (id) => {
        await delay(400);
        mockTasks = mockTasks.filter(t => t.id !== id);
        saveTasks(mockTasks);
        return { data: id };
      },
      async onQueryStarted(id, { dispatch, queryFulfilled }) {
        const patchResult = dispatch(
          apiSlice.util.updateQueryData('getTasks', undefined, (draft) => {
            const index = draft.findIndex(t => t.id === id);
            if (index !== -1) {
              draft.splice(index, 1);
            }
          })
        );
        try {
          await queryFulfilled;
        } catch {
          patchResult.undo();
        }
      }
    }),
  }),
});

export const {
  useGetTasksQuery,
  useAddTaskMutation,
  useUpdateTaskMutation,
  useDeleteTaskMutation,
} = apiSlice;
