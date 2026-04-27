import { useEffect, useState } from 'react';
import { taskApi, userApi } from '../../../api/index.js';
import { useAuthStore } from '../../../stores/auth.store.js';
import { useUIStore } from '../../../stores/ui.store.js';
import { TaskFormModal } from '../components/TaskFormModal.jsx';
import { TaskTable } from '../components/TaskTable.jsx';
import { TaskFilters } from '../components/TaskFilters.jsx';

export function TasksPage() {
  const user = useAuthStore((state) => state.user);
  const [tasks, setTasks] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);

  const filters = useUIStore((state) => state.taskFilters);
  const pagination = useUIStore((state) => state.taskPagination);
  const isModalOpen = useUIStore((state) => state.isCreateTaskModalOpen);

  useEffect(() => {
    const fetchTasks = async () => {
      try {
        setLoading(true);
        const response = await taskApi.getTasks({
          ...filters,
          ...pagination,
        });
        setTasks(response.data.tasks);
        setTotal(response.data.total);
      } catch (error) {
        console.error('Failed to fetch tasks:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchTasks();
  }, [filters, pagination]);

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const response = await userApi.getUsers(100);
        console.log('Users response:', response);
        console.log('Users data:', response.data);
        setUsers(response.data);
      } catch (error) {
        console.error('Failed to fetch users:', error);
      }
    };

    fetchUsers();
  }, []);

  return (
    <div className="container">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-gray-900">Tasks</h1>
        <TaskCreateButton />
      </div>

      <TaskFilters users={users} />

      {loading ? (
        <div className="text-center py-12">
          <p className="text-gray-600">Loading tasks...</p>
        </div>
      ) : (
        <>
          <TaskTable tasks={tasks} users={users} />
          {total > pagination.limit && (
            <Pagination total={total} />
          )}
        </>
      )}

      {isModalOpen && <TaskFormModal users={users} onClose={() => {}} />}
    </div>
  );
}

function TaskCreateButton() {
  const setCreateTaskModalOpen = useUIStore((state) => state.setCreateTaskModalOpen);

  return (
    <button
      onClick={() => setCreateTaskModalOpen(true)}
      className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700"
    >
      + New Task
    </button>
  );
}

function Pagination({ total }) {
  const pagination = useUIStore((state) => state.taskPagination);
  const setPagination = useUIStore((state) => state.setTaskPagination);

  return (
    <div className="flex justify-between items-center mt-6">
      <p className="text-sm text-gray-600">
        Showing {pagination.offset + 1} to {Math.min(pagination.offset + pagination.limit, total)} of {total}
      </p>
      <div className="space-x-2">
        <button
          onClick={() => setPagination({ offset: Math.max(0, pagination.offset - pagination.limit) })}
          disabled={pagination.offset === 0}
          className="px-4 py-2 border border-gray-300 rounded-md disabled:opacity-50"
        >
          Previous
        </button>
        <button
          onClick={() => setPagination({ offset: pagination.offset + pagination.limit })}
          disabled={pagination.offset + pagination.limit >= total}
          className="px-4 py-2 border border-gray-300 rounded-md disabled:opacity-50"
        >
          Next
        </button>
      </div>
    </div>
  );
}
