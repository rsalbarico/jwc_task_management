import { getPerson, deletePerson } from '@/app/actions/people';
import { getTasksByPerson } from '@/app/actions/tasks';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ArrowLeft, Edit, Mail, Phone, MapPin, Building2, Briefcase, CheckSquare } from 'lucide-react';
import Link from 'next/link';
import { notFound, redirect } from 'next/navigation';
import { DeleteButton } from '@/components/ui/delete-button';

interface Props {
  params: Promise<{ id: string }>;
}

export default async function PersonDetailPage({ params }: Props) {
  const { id } = await params;
  const person = await getPerson(parseInt(id));

  if (!person) {
    notFound();
  }

  const tasks = await getTasksByPerson(person.id);

  async function handleDelete() {
    'use server';
    await deletePerson(parseInt(id));
    redirect('/dashboard/people');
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

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pt-12 lg:pt-0">
        <div className="flex items-center gap-4">
          <Link href="/dashboard/people">
            <Button variant="ghost" size="icon">
              <ArrowLeft className="h-5 w-5" />
            </Button>
          </Link>
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center text-primary text-xl font-semibold">
              {person.first_name[0]}{person.last_name[0]}
            </div>
            <div>
              <h1 className="text-3xl font-bold text-foreground">
                {person.first_name} {person.last_name}
              </h1>
              {person.job_title && (
                <p className="text-muted-foreground">{person.job_title}</p>
              )}
            </div>
          </div>
        </div>
        <div className="flex gap-2">
          <Link href={`/dashboard/people/${person.id}/edit`}>
            <Button variant="outline" className="gap-2 bg-transparent">
              <Edit className="h-4 w-4" />
              Edit
            </Button>
          </Link>
          <DeleteButton action={handleDelete} itemName="person" />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Contact Information</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {person.email && (
              <div className="flex items-center gap-3">
                <Mail className="h-5 w-5 text-muted-foreground" />
                <a href={`mailto:${person.email}`} className="text-primary hover:underline">
                  {person.email}
                </a>
              </div>
            )}
            {person.phone && (
              <div className="flex items-center gap-3">
                <Phone className="h-5 w-5 text-muted-foreground" />
                <a href={`tel:${person.phone}`} className="text-primary hover:underline">
                  {person.phone}
                </a>
              </div>
            )}
            {person.job_title && (
              <div className="flex items-center gap-3">
                <Briefcase className="h-5 w-5 text-muted-foreground" />
                <span>{person.job_title}</span>
              </div>
            )}
            {person.business && (
              <div className="flex items-center gap-3">
                <Building2 className="h-5 w-5 text-muted-foreground" />
                <Link href={`/dashboard/businesses/${person.business.id}`} className="text-primary hover:underline">
                  {person.business.name}
                </Link>
              </div>
            )}
            {(person.address || person.city) && (
              <div className="flex items-start gap-3">
                <MapPin className="h-5 w-5 text-muted-foreground mt-0.5" />
                <div>
                  {person.address && <p>{person.address}</p>}
                  <p>
                    {[person.city, person.state, person.zip_code].filter(Boolean).join(', ')}
                  </p>
                  {person.country && <p>{person.country}</p>}
                </div>
              </div>
            )}
            {!person.email && !person.phone && !person.address && !person.business && (
              <p className="text-muted-foreground">No contact information available</p>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Tags</CardTitle>
          </CardHeader>
          <CardContent>
            {person.tags && person.tags.length > 0 ? (
              <div className="flex flex-wrap gap-2">
                {person.tags.map((tag) => (
                  <span
                    key={tag.id}
                    className="px-3 py-1 rounded-full text-sm font-medium border"
                    style={{ borderColor: tag.color, color: tag.color }}
                  >
                    {tag.name}
                  </span>
                ))}
              </div>
            ) : (
              <p className="text-muted-foreground">No tags assigned</p>
            )}
          </CardContent>
        </Card>
      </div>

      {person.notes && (
        <Card>
          <CardHeader>
            <CardTitle>Notes</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="whitespace-pre-wrap">{person.notes}</p>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <CheckSquare className="h-5 w-5" />
            Tasks ({tasks.length})
          </CardTitle>
          <Link href={`/dashboard/tasks/new?person_id=${person.id}`}>
            <Button size="sm">Add Task</Button>
          </Link>
        </CardHeader>
        <CardContent>
          {tasks.length === 0 ? (
            <p className="text-muted-foreground text-center py-4">No tasks assigned to this person</p>
          ) : (
            <div className="space-y-3">
              {tasks.map((task) => (
                <Link
                  key={task.id}
                  href={`/dashboard/tasks/${task.id}`}
                  className="flex items-center justify-between p-3 rounded-lg border border-border hover:bg-accent transition-colors"
                >
                  <div>
                    <h4 className="font-medium">{task.title}</h4>
                    {task.business_name && (
                      <p className="text-sm text-muted-foreground">{task.business_name}</p>
                    )}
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
