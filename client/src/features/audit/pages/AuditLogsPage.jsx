import { useEffect, useState } from 'react';
import { auditApi } from '../../../api/index.js';
import { useAuthStore } from '../../../stores/auth.store.js';

export function AuditLogsPage() {
  const user = useAuthStore((state) => state.user);
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState({ offset: 0, limit: 50 });
  const [total, setTotal] = useState(0);

  useEffect(() => {
    fetchAuditLogs();
  }, [pagination]);

  const fetchAuditLogs = async () => {
    try {
      setLoading(true);
      const response = await auditApi.getAuditLogs(pagination.limit, pagination.offset);
      setLogs(response.data.logs);
      setTotal(response.data.total);
    } catch (error) {
      console.error('Failed to fetch audit logs:', error);
    } finally {
      setLoading(false);
    }
  };

  // Only admins can see this page
  if (user?.role !== 'ADMIN') {
    return (
      <div className="container">
        <p className="text-red-600">Access denied. Admin only.</p>
      </div>
    );
  }

  const getActionColor = (action) => {
    if (action.includes('CREATED')) return 'text-green-600';
    if (action.includes('DELETED')) return 'text-red-600';
    if (action.includes('UPDATED')) return 'text-blue-600';
    return 'text-gray-600';
  };

  return (
    <div className="container">
      <h1 className="text-3xl font-bold text-gray-900 mb-6">Audit Logs</h1>

      {loading ? (
        <div className="text-center py-12">
          <p className="text-gray-600">Loading audit logs...</p>
        </div>
      ) : (
        <>
          <div className="bg-white rounded-lg shadow overflow-hidden">
            <table className="w-full">
              <thead className="bg-gray-50 border-b">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase">Action</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase">Actor</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase">Entity</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {logs.map((log) => (
                  <tr key={log.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 text-sm">
                      <span className={`font-medium ${getActionColor(log.action)}`}>
                        {log.action}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-600">
                      {log.actorUser.name}
                      <p className="text-xs text-gray-500">{log.actorUser.email}</p>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-600">
                      {log.entityType}
                      <p className="text-xs text-gray-500">{log.entityId.slice(0, 8)}</p>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-600">
                      {new Date(log.createdAt).toLocaleString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {logs.length === 0 && (
              <div className="text-center py-12">
                <p className="text-gray-600">No audit logs found</p>
              </div>
            )}
          </div>

          {total > pagination.limit && (
            <div className="flex justify-between items-center mt-6">
              <p className="text-sm text-gray-600">
                Showing {pagination.offset + 1} to {Math.min(pagination.offset + pagination.limit, total)} of {total}
              </p>
              <div className="space-x-2">
                <button
                  onClick={() => setPagination({ ...pagination, offset: Math.max(0, pagination.offset - pagination.limit) })}
                  disabled={pagination.offset === 0}
                  className="px-4 py-2 border border-gray-300 rounded-md disabled:opacity-50"
                >
                  Previous
                </button>
                <button
                  onClick={() => setPagination({ ...pagination, offset: pagination.offset + pagination.limit })}
                  disabled={pagination.offset + pagination.limit >= total}
                  className="px-4 py-2 border border-gray-300 rounded-md disabled:opacity-50"
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
