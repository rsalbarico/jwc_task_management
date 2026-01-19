import { getTasks } from '@/app/actions/tasks';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Plus, CheckSquare, Calendar, Building2, User } from 'lucide-react';
import Link from 'next/link';
import { TaskStatusBadge } from '@/components/tasks/task-status-badge';

export default async function TasksPage() {
  const tasks = await getTasks();

  const priorityColors: Record<string, string> = {
    low: 'bg-slate-100 text-slate-700',
    medium: 'bg-blue-100 text-blue-700',
    high: 'bg-orange-100 text-orange-700',
    urgent: 'bg-red-100 text-red-700',
  };

  const groupedTasks = {
    pending: tasks.filter((t) => t.status === 'pending'),
    in_progress: tasks.filter((t) => t.status === 'in_progress'),
    completed: tasks.filter((t) => t.status === 'completed'),
    cancelled: tasks.filter((t) => t.status === 'cancelled'),
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pt-12 lg:pt-0">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Tasks</h1>
          <p className="text-muted-foreground mt-1">Manage and track your tasks</p>
        </div>
        <Link href="/dashboard/tasks/new">
          <Button className="gap-2">
            <Plus className="h-4 w-4" />
            Add Task
          </Button>
        </Link>
      </div>

      {tasks.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-16">
            <CheckSquare className="h-12 w-12 text-muted-foreground mb-4" />
            <h3 className="text-lg font-medium text-foreground">No tasks yet</h3>
            <p className="text-muted-foreground mb-4">Get started by creating your first task</p>
            <Link href="/dashboard/tasks/new">
              <Button>Add Task</Button>
            </Link>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-4 gap-6">
          {Object.entries(groupedTasks).map(([status, statusTasks]) => (
            <div key={status} className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-semibold text-foreground capitalize">
                  {status.replace('_', ' ')}
                </h2>
                <span className="text-sm text-muted-foreground">{statusTasks.length}</span>
              </div>
              <div className="space-y-3">
                {statusTasks.map((task) => (
                  <Link key={task.id} href={`/dashboard/tasks/${task.id}`}>
                    <Card className="hover:shadow-md transition-shadow cursor-pointer">
                      <CardHeader className="pb-2">
                        <div className="flex items-start justify-between gap-2">
                          <CardTitle className="text-base line-clamp-2">{task.title}</CardTitle>
                          <span className={`px-2 py-0.5 rounded-full text-xs font-medium shrink-0 ${priorityColors[task.priority]}`}>
                            {task.priority}
                          </span>
                        </div>
                      </CardHeader>
                      <CardContent className="space-y-2 text-sm">
                        {task.description && (
                          <p className="text-muted-foreground line-clamp-2">{task.description}</p>
                        )}
                        <div className="flex flex-wrap gap-2 text-muted-foreground">
                          {task.due_date && (
                            <div className="flex items-center gap-1">
                              <Calendar className="h-3 w-3" />
                              <span>{new Date(task.due_date).toLocaleDateString()}</span>
                            </div>
                          )}
                          {task.business_name && (
                            <div className="flex items-center gap-1">
                              <Building2 className="h-3 w-3" />
                              <span className="truncate max-w-24">{task.business_name}</span>
                            </div>
                          )}
                          {task.person_name && (
                            <div className="flex items-center gap-1">
                              <User className="h-3 w-3" />
                              <span className="truncate max-w-24">{task.person_name}</span>
                            </div>
                          )}
                        </div>
                        <TaskStatusBadge taskId={task.id} currentStatus={task.status} />
                      </CardContent>
                    </Card>
                  </Link>
                ))}
                {statusTasks.length === 0 && (
                  <Card className="border-dashed">
                    <CardContent className="py-8 text-center text-muted-foreground text-sm">
                      No {status.replace('_', ' ')} tasks
                    </CardContent>
                  </Card>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
