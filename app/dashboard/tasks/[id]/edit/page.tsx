import { TaskForm } from '@/components/forms/task-form';
import { getTask } from '@/app/actions/tasks';
import { getBusinesses } from '@/app/actions/businesses';
import { getPeople } from '@/app/actions/people';
import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { notFound } from 'next/navigation';

interface Props {
  params: Promise<{ id: string }>;
}

export default async function EditTaskPage({ params }: Props) {
  const { id } = await params;
  const [task, businesses, people] = await Promise.all([
    getTask(parseInt(id)),
    getBusinesses(),
    getPeople(),
  ]);

  if (!task) {
    notFound();
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4 pt-12 lg:pt-0">
        <Link href={`/dashboard/tasks/${id}`}>
          <Button variant="ghost" size="icon">
            <ArrowLeft className="h-5 w-5" />
          </Button>
        </Link>
        <div>
          <h1 className="text-3xl font-bold text-foreground">Edit Task</h1>
          <p className="text-muted-foreground mt-1">Update task details</p>
        </div>
      </div>

      <TaskForm task={task} businesses={businesses} people={people} />
    </div>
  );
}
