import { query } from '@/lib/db';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Building2, Users, CheckSquare, Tags, FolderTree, Clock } from 'lucide-react';
import Link from 'next/link';
import type { RowDataPacket } from 'mysql2';

interface CountResult extends RowDataPacket {
  count: number;
}

interface TaskResult extends RowDataPacket {
  id: number;
  title: string;
  status: string;
  priority: string;
  due_date: string | null;
  business_name: string | null;
  person_name: string | null;
}

async function getStats() {
  const [businesses, people, tasks, pendingTasks, categories, tags] = await Promise.all([
    query<CountResult[]>('SELECT COUNT(*) as count FROM businesses'),
    query<CountResult[]>('SELECT COUNT(*) as count FROM people'),
    query<CountResult[]>('SELECT COUNT(*) as count FROM tasks'),
    query<CountResult[]>("SELECT COUNT(*) as count FROM tasks WHERE status IN ('pending', 'in_progress')"),
    query<CountResult[]>('SELECT COUNT(*) as count FROM categories'),
    query<CountResult[]>('SELECT COUNT(*) as count FROM tags'),
  ]);

  return {
    businesses: businesses[0]?.count || 0,
    people: people[0]?.count || 0,
    tasks: tasks[0]?.count || 0,
    pendingTasks: pendingTasks[0]?.count || 0,
    categories: categories[0]?.count || 0,
    tags: tags[0]?.count || 0,
  };
}

async function getRecentTasks() {
  const tasks = await query<TaskResult[]>(`
    SELECT 
      t.id, t.title, t.status, t.priority, t.due_date,
      b.name as business_name,
      CONCAT(p.first_name, ' ', p.last_name) as person_name
    FROM tasks t
    LEFT JOIN businesses b ON t.business_id = b.id
    LEFT JOIN people p ON t.person_id = p.id
    ORDER BY t.created_at DESC
    LIMIT 5
  `);
  return tasks;
}

const priorityColors: Record<string, string> = {
  low: 'bg-slate-100 text-slate-700',
  medium: 'bg-blue-100 text-blue-700',
  high: 'bg-orange-100 text-orange-700',
  urgent: 'bg-red-100 text-red-700',
};

const statusColors: Record<string, string> = {
  pending: 'bg-yellow-100 text-yellow-700',
  in_progress: 'bg-blue-100 text-blue-700',
  completed: 'bg-green-100 text-green-700',
  cancelled: 'bg-gray-100 text-gray-700',
};

export default async function DashboardPage() {
  const stats = await getStats();
  const recentTasks = await getRecentTasks();

  const statCards = [
    { title: 'Businesses', value: stats.businesses, icon: Building2, href: '/dashboard/businesses', color: 'text-blue-600' },
    { title: 'People', value: stats.people, icon: Users, href: '/dashboard/people', color: 'text-green-600' },
    { title: 'Total Tasks', value: stats.tasks, icon: CheckSquare, href: '/dashboard/tasks', color: 'text-purple-600' },
    { title: 'Pending Tasks', value: stats.pendingTasks, icon: Clock, href: '/dashboard/tasks', color: 'text-orange-600' },
    { title: 'Categories', value: stats.categories, icon: FolderTree, href: '/dashboard/categories', color: 'text-teal-600' },
    { title: 'Tags', value: stats.tags, icon: Tags, href: '/dashboard/tags', color: 'text-pink-600' },
  ];

  return (
    <div className="space-y-8">
      <div className="pt-12 lg:pt-0">
        <h1 className="text-3xl font-bold text-foreground">Dashboard</h1>
        <p className="text-muted-foreground mt-1">Overview of your contacts and tasks</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {statCards.map((stat) => (
          <Link key={stat.title} href={stat.href}>
            <Card className="hover:shadow-md transition-shadow cursor-pointer">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  {stat.title}
                </CardTitle>
                <stat.icon className={`h-5 w-5 ${stat.color}`} />
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold">{stat.value}</div>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <CheckSquare className="h-5 w-5" />
            Recent Tasks
          </CardTitle>
        </CardHeader>
        <CardContent>
          {recentTasks.length === 0 ? (
            <p className="text-muted-foreground text-center py-8">No tasks yet. Create your first task!</p>
          ) : (
            <div className="space-y-4">
              {recentTasks.map((task) => (
                <Link
                  key={task.id}
                  href={`/dashboard/tasks/${task.id}`}
                  className="flex items-center justify-between p-4 rounded-lg border border-border hover:bg-accent transition-colors"
                >
                  <div className="flex-1">
                    <h3 className="font-medium text-foreground">{task.title}</h3>
                    <p className="text-sm text-muted-foreground">
                      {task.business_name || task.person_name || 'Unassigned'}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${priorityColors[task.priority]}`}>
                      {task.priority}
                    </span>
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${statusColors[task.status]}`}>
                      {task.status.replace('_', ' ')}
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
