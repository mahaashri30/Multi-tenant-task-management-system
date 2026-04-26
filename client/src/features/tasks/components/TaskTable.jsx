import { useAuthStore } from '../../../stores/auth.store.js';
import { taskApi } from '../../../api/index.js';
import { useUIStore } from '../../../stores/ui.store.js';

export function TaskTable({ tasks, users }) {
  const user = useAuthStore((state) => state.user);
  const setEditTaskModal = useUIStore((state) => state.setEditTaskModal);
  const [deleting, setDeleting] = React.useState(null);

  const canEdit = (task) => {
    return user.role === 'ADMIN' || task.createdBy.id === user.id;
  };

  const canDelete = (task) => {
    return user.role === 'ADMIN' || task.createdBy.id === user.id;
  };

  const handleDelete = async (taskId) => {
    if (!window.confirm('Are you sure?')) return;
    try {
      setDeleting(taskId);
      await taskApi.deleteTask(taskId);
      // Refetch tasks
      window.location.reload();
    } catch (error) {
      console.error('Failed to delete task:', error);
      setDeleting(null);
    }
  };

  const statusBadge = (status) => {
    const colors = {
      TODO: 'bg-yellow-100 text-yellow-800',
      IN_PROGRESS: 'bg-blue-100 text-blue-800',
      DONE: 'bg-green-100 text-green-800',
    };
    return colors[status] || 'bg-gray-100 text-gray-800';
  };

  const priorityBadge = (priority) => {
    const colors = {
      LOW: 'text-gray-600',
      MEDIUM: 'text-orange-600',
      HIGH: 'text-red-600',
    };
    return colors[priority] || 'text-gray-600';
  };

  return (
    <div className="bg-white rounded-lg shadow overflow-hidden">
      <table className="w-full">
        <thead className="bg-gray-50 border-b">
          <tr>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase">Title</th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase">Status</th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase">Priority</th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase">Assigned</th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase">Created By</th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y">
          {tasks.map((task) => (
            <tr key={task.id} className="hover:bg-gray-50">
              <td className="px-6 py-4 text-sm font-medium text-gray-900">{task.title}</td>
              <td className="px-6 py-4 text-sm">
                <span className={`px-2 py-1 rounded text-xs font-medium ${statusBadge(task.status)}`}>
                  {task.status}
                </span>
              </td>
              <td className="px-6 py-4 text-sm">
                <span className={`font-medium ${priorityBadge(task.priority)}`}>
                  {task.priority}
                </span>
              </td>
              <td className="px-6 py-4 text-sm text-gray-600">
                {task.assignedTo?.name || '-'}
              </td>
              <td className="px-6 py-4 text-sm text-gray-600">
                {task.createdBy.name}
              </td>
              <td className="px-6 py-4 text-sm space-x-2">
                {canEdit(task) && (
                  <button
                    onClick={() => setEditTaskModal(true, task.id)}
                    className="text-blue-600 hover:text-blue-900"
                  >
                    Edit
                  </button>
                )}
                {canDelete(task) && (
                  <button
                    onClick={() => handleDelete(task.id)}
                    disabled={deleting === task.id}
                    className="text-red-600 hover:text-red-900 disabled:opacity-50"
                  >
                    {deleting === task.id ? 'Deleting...' : 'Delete'}
                  </button>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {tasks.length === 0 && (
        <div className="text-center py-12">
          <p className="text-gray-600">No tasks found</p>
        </div>
      )}
    </div>
  );
}

import React from 'react';
