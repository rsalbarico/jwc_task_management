import { TaskForm } from '@/components/forms/task-form';
import { getBusinesses } from '@/app/actions/businesses';
import { getPeople } from '@/app/actions/people';
import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';

interface Props {
  searchParams: Promise<{ business_id?: string; person_id?: string }>;
}

export default async function NewTaskPage({ searchParams }: Props) {
  const params = await searchParams;
  const [businesses, people] = await Promise.all([getBusinesses(), getPeople()]);

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4 pt-12 lg:pt-0">
        <Link href="/dashboard/tasks">
          <Button variant="ghost" size="icon">
            <ArrowLeft className="h-5 w-5" />
          </Button>
        </Link>
        <div>
          <h1 className="text-3xl font-bold text-foreground">New Task</h1>
          <p className="text-muted-foreground mt-1">Create a new task</p>
        </div>
      </div>

      <TaskForm 
        businesses={businesses} 
        people={people} 
        defaultBusinessId={params.business_id}
        defaultPersonId={params.person_id}
      />
    </div>
  );
}
