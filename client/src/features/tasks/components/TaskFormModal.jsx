import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { taskApi } from '../../../api/index.js';
import { useUIStore } from '../../../stores/ui.store.js';
import { useEffect, useState } from 'react';

const taskSchema = z.object({
  title: z.string().min(1, 'Title is required'),
  description: z.string().optional(),
  priority: z.enum(['LOW', 'MEDIUM', 'HIGH']).default('MEDIUM'),
  status: z.enum(['TODO', 'IN_PROGRESS', 'DONE']).default('TODO'),
  dueDate: z.string().optional(),
  assignedToId: z.string().optional(),
});

export function TaskFormModal({ users, onClose }) {
  const editingTaskId = useUIStore((state) => state.editingTaskId);
  const setCreateModalOpen = useUIStore((state) => state.setCreateTaskModalOpen);
  const setEditModal = useUIStore((state) => state.setEditTaskModal);
  const [existingTask, setExistingTask] = useState(null);
  const [loading, setLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    reset,
  } = useForm({
    resolver: zodResolver(taskSchema),
    defaultValues: existingTask || undefined,
  });

  useEffect(() => {
    if (editingTaskId) {
      const fetchTask = async () => {
        try {
          setLoading(true);
          const response = await taskApi.getTask(editingTaskId);
          setExistingTask(response.data);
          reset(response.data);
        } catch (error) {
          console.error('Failed to fetch task:', error);
        } finally {
          setLoading(false);
        }
      };
      fetchTask();
    }
  }, [editingTaskId, reset]);

  const onSubmit = async (data) => {
    try {
      // Format dueDate to ISO datetime if provided
      let formattedData = { ...data };
      
      if (data.dueDate) {
        // datetime-local gives "YYYY-MM-DDTHH:mm", convert to ISO string
        const dateObj = new Date(data.dueDate);
        formattedData.dueDate = dateObj.toISOString();
      } else {
        delete formattedData.dueDate;
      }

      // Remove empty assignedToId
      if (!data.assignedToId) {
        delete formattedData.assignedToId;
      }

      // Remove status when creating (it's always TODO)
      if (!editingTaskId) {
        delete formattedData.status;
      }

      if (editingTaskId) {
        await taskApi.updateTask(editingTaskId, formattedData);
      } else {
        await taskApi.createTask(formattedData);
      }
      
      // Close modal and refetch
      setCreateModalOpen(false);
      setEditModal(false);
      window.location.reload();
    } catch (error) {
      console.error('Failed to save task:', error);
    }
  };

  const closeModal = () => {
    setCreateModalOpen(false);
    setEditModal(false);
    reset();
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center">
      <div className="bg-white rounded-lg shadow-lg w-full max-w-md p-6">
        <h2 className="text-2xl font-bold mb-4">
          {editingTaskId ? 'Edit Task' : 'Create Task'}
        </h2>

        {loading ? (
          <p>Loading...</p>
        ) : (
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700">Title *</label>
              <input
                {...register('title')}
                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md"
                placeholder="Task title"
              />
              {errors.title && <p className="text-red-600 text-sm mt-1">{errors.title.message}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700">Description</label>
              <textarea
                {...register('description')}
                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md"
                placeholder="Task description"
                rows="4"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700">Priority</label>
                <select
                  {...register('priority')}
                  className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md"
                >
                  <option value="LOW">Low</option>
                  <option value="MEDIUM">Medium</option>
                  <option value="HIGH">High</option>
                </select>
              </div>

              {editingTaskId && (
                <div>
                  <label className="block text-sm font-medium text-gray-700">Status</label>
                  <select
                    {...register('status')}
                    className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md"
                  >
                    <option value="TODO">To Do</option>
                    <option value="IN_PROGRESS">In Progress</option>
                    <option value="DONE">Done</option>
                  </select>
                </div>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700">Assign To</label>
              <select
                {...register('assignedToId')}
                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md"
              >
                <option value="">Unassigned</option>
                {users.map((user) => (
                  <option key={user.id} value={user.id}>
                    {user.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700">Due Date</label>
              <input
                {...register('dueDate')}
                type="datetime-local"
                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md"
              />
            </div>

            <div className="flex gap-2 pt-4">
              <button
                type="submit"
                disabled={isSubmitting}
                className="flex-1 bg-blue-600 text-white py-2 rounded-md hover:bg-blue-700 disabled:bg-gray-400"
              >
                {isSubmitting ? 'Saving...' : 'Save Task'}
              </button>
              <button
                type="button"
                onClick={closeModal}
                className="flex-1 bg-gray-300 text-gray-700 py-2 rounded-md hover:bg-gray-400"
              >
                Cancel
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
