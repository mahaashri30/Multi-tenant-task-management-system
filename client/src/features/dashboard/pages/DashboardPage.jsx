import { useAuthStore } from '../../../stores/auth.store.js';
import { useEffect, useState } from 'react';
import { taskApi } from '../../../api/index.js';

export function DashboardPage() {
  const user = useAuthStore((state) => state.user);
  const [stats, setStats] = useState({
    totalTasks: 0,
    completedTasks: 0,
    inProgressTasks: 0,
    todoTasks: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        // Fetch all tasks to calculate stats
        const response = await taskApi.getTasks({ limit: 1000 });
        const tasks = response.data.tasks || [];

        const stats = {
          totalTasks: tasks.length,
          completedTasks: tasks.filter((t) => t.status === 'DONE').length,
          inProgressTasks: tasks.filter((t) => t.status === 'IN_PROGRESS').length,
          todoTasks: tasks.filter((t) => t.status === 'TODO').length,
        };

        setStats(stats);
      } catch (error) {
        console.error('Failed to fetch stats:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, []);

  return (
    <div className="container">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-gray-600 mt-2">Welcome back, {user?.name}!</p>
      </div>

      {loading ? (
        <div className="text-center py-12">
          <p className="text-gray-600">Loading...</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <StatCard
            title="Total Tasks"
            value={stats.totalTasks}
            color="bg-blue-50 border-blue-200"
            textColor="text-blue-700"
          />
          <StatCard
            title="To Do"
            value={stats.todoTasks}
            color="bg-yellow-50 border-yellow-200"
            textColor="text-yellow-700"
          />
          <StatCard
            title="In Progress"
            value={stats.inProgressTasks}
            color="bg-purple-50 border-purple-200"
            textColor="text-purple-700"
          />
          <StatCard
            title="Completed"
            value={stats.completedTasks}
            color="bg-green-50 border-green-200"
            textColor="text-green-700"
          />
        </div>
      )}
    </div>
  );
}

function StatCard({ title, value, color, textColor }) {
  return (
    <div className={`border-l-4 ${color} rounded-lg p-6`}>
      <p className="text-gray-600 text-sm font-medium">{title}</p>
      <p className={`${textColor} text-3xl font-bold mt-2`}>{value}</p>
    </div>
  );
}
