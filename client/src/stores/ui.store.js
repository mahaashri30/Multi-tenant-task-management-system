import { create } from 'zustand';

export const useUIStore = create((set) => ({
  // Modal state
  isCreateTaskModalOpen: false,
  setCreateTaskModalOpen: (open) => set({ isCreateTaskModalOpen: open }),

  isEditTaskModalOpen: false,
  editingTaskId: null,
  setEditTaskModal: (open, taskId = null) =>
    set({ isEditTaskModalOpen: open, editingTaskId: taskId }),

  // Filters
  taskFilters: {
    status: null,
    priority: null,
    assignedToId: null,
    search: '',
  },
  setTaskFilters: (filters) =>
    set((state) => ({
      taskFilters: { ...state.taskFilters, ...filters },
    })),

  // Pagination
  taskPagination: {
    offset: 0,
    limit: 50,
  },
  setTaskPagination: (pagination) =>
    set((state) => ({
      taskPagination: { ...state.taskPagination, ...pagination },
    })),
}));
