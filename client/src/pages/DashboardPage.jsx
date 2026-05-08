import { useEffect, useState } from 'react';
import { dashboardService } from '../services/dashboard.service.js';
import { StatsCard } from '../components/dashboard/StatsCard.jsx';
import { OverdueList } from '../components/dashboard/OverdueList.jsx';
import { ActivityFeed } from '../components/dashboard/ActivityFeed.jsx';
import { Spinner } from '../components/common/Common.jsx';

export default function DashboardPage() {
  const [stats, setStats] = useState(null);
  const [taskStats, setTaskStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const [dashRes, tasksRes] = await Promise.all([
        dashboardService.getStats(),
        dashboardService.getTaskStats(),
      ]);
      setStats(dashRes.data.data);
      setTaskStats(tasksRes.data.data);
    } catch (err) {
      console.error('Failed to fetch stats:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <Spinner />
      </div>
    );
  }

  const { statusBreakdown } = taskStats || {};

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-6xl mx-auto">
        <h1 className="text-3xl font-bold text-gray-900 mb-8">📊 Dashboard</h1>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          <StatsCard
            title="Total Projects"
            value={stats?.totalProjects || 0}
            icon="📁"
            color="blue"
          />
          <StatsCard
            title="Total Tasks"
            value={stats?.totalTasks || 0}
            icon="✓"
            color="green"
          />
          <StatsCard
            title="Due Today"
            value={stats?.tasksDueToday || 0}
            icon="📅"
            color="yellow"
          />
          <StatsCard
            title="In Progress"
            value={statusBreakdown?.IN_PROGRESS || 0}
            icon="🚀"
            color="purple"
          />
        </div>

        {/* Task Status Breakdown */}
        {statusBreakdown && (
          <div className="bg-white rounded-lg p-6 mb-8">
            <h2 className="text-lg font-bold mb-4">📊 Task Status Breakdown</h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="text-center">
                <div className="text-3xl font-bold text-gray-500">{statusBreakdown.TODO}</div>
                <p className="text-sm text-gray-600">To Do</p>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold text-blue-500">{statusBreakdown.IN_PROGRESS}</div>
                <p className="text-sm text-gray-600">In Progress</p>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold text-purple-500">{statusBreakdown.REVIEW}</div>
                <p className="text-sm text-gray-600">Review</p>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold text-green-500">{statusBreakdown.DONE}</div>
                <p className="text-sm text-gray-600">Done</p>
              </div>
            </div>
          </div>
        )}

        {/* Overdue and Activity */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <OverdueList tasks={stats?.overdueTasks || []} />
          <ActivityFeed activities={stats?.recentActivity || []} />
        </div>
      </div>
    </div>
  );
}
