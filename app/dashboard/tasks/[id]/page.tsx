import { getTask, deleteTask } from '@/app/actions/tasks';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ArrowLeft, Edit, Calendar, Building2, User, Clock, AlertCircle } from 'lucide-react';
import Link from 'next/link';
import { notFound, redirect } from 'next/navigation';
import { DeleteButton } from '@/components/ui/delete-button';
import { TaskStatusBadge } from '@/components/tasks/task-status-badge';

interface Props {
  params: Promise<{ id: string }>;
}

export default async function TaskDetailPage({ params }: Props) {
  const { id } = await params;
  const task = await getTask(parseInt(id));

  if (!task) {
    notFound();
  }

  async function handleDelete() {
    'use server';
    await deleteTask(parseInt(id));
    redirect('/dashboard/tasks');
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

  const isOverdue = task.due_date && new Date(task.due_date) < new Date() && task.status !== 'completed';

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pt-12 lg:pt-0">
        <div className="flex items-center gap-4">
          <Link href="/dashboard/tasks">
            <Button variant="ghost" size="icon">
              <ArrowLeft className="h-5 w-5" />
            </Button>
          </Link>
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-3xl font-bold text-foreground">{task.title}</h1>
              <span className={`px-3 py-1 rounded-full text-sm font-medium ${priorityColors[task.priority]}`}>
                {task.priority}
              </span>
            </div>
            {isOverdue && (
              <div className="flex items-center gap-2 text-destructive mt-1">
                <AlertCircle className="h-4 w-4" />
                <span className="text-sm font-medium">Overdue</span>
              </div>
            )}
          </div>
        </div>
        <div className="flex gap-2">
          <Link href={`/dashboard/tasks/${task.id}/edit`}>
            <Button variant="outline" className="gap-2 bg-transparent">
              <Edit className="h-4 w-4" />
              Edit
            </Button>
          </Link>
          <DeleteButton action={handleDelete} itemName="task" />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Task Details</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div>
              <h3 className="text-sm font-medium text-muted-foreground mb-2">Status</h3>
              <TaskStatusBadge taskId={task.id} currentStatus={task.status} />
            </div>

            {task.description && (
              <div>
                <h3 className="text-sm font-medium text-muted-foreground mb-2">Description</h3>
                <p className="whitespace-pre-wrap">{task.description}</p>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <h3 className="text-sm font-medium text-muted-foreground mb-2">Priority</h3>
                <span className={`px-3 py-1 rounded-full text-sm font-medium ${priorityColors[task.priority]}`}>
                  {task.priority}
                </span>
              </div>

              {task.due_date && (
                <div>
                  <h3 className="text-sm font-medium text-muted-foreground mb-2">Due Date</h3>
                  <div className={`flex items-center gap-2 ${isOverdue ? 'text-destructive' : ''}`}>
                    <Calendar className="h-4 w-4" />
                    <span>{new Date(task.due_date).toLocaleDateString()}</span>
                  </div>
                </div>
              )}
            </div>

            <div>
              <h3 className="text-sm font-medium text-muted-foreground mb-2">Created</h3>
              <div className="flex items-center gap-2 text-muted-foreground">
                <Clock className="h-4 w-4" />
                <span>{new Date(task.created_at).toLocaleString()}</span>
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Assignment</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {task.business_name ? (
                <div>
                  <h3 className="text-sm font-medium text-muted-foreground mb-2">Business</h3>
                  <Link 
                    href={`/dashboard/businesses/${task.business_id}`}
                    className="flex items-center gap-2 text-primary hover:underline"
                  >
                    <Building2 className="h-4 w-4" />
                    {task.business_name}
                  </Link>
                </div>
              ) : null}

              {task.person_name ? (
                <div>
                  <h3 className="text-sm font-medium text-muted-foreground mb-2">Person</h3>
                  <Link 
                    href={`/dashboard/people/${task.person_id}`}
                    className="flex items-center gap-2 text-primary hover:underline"
                  >
                    <User className="h-4 w-4" />
                    {task.person_name}
                  </Link>
                </div>
              ) : null}

              {!task.business_name && !task.person_name && (
                <p className="text-muted-foreground">Not assigned to any business or person</p>
              )}
            </CardContent>
          </Card>

          {task.assignee_name && (
            <Card>
              <CardHeader>
                <CardTitle>Created By</CardTitle>
              </CardHeader>
              <CardContent>
                <p>{task.assignee_name}</p>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
