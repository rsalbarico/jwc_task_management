import { getBusiness, deleteBusiness } from '@/app/actions/businesses';
import { getTasksByBusiness } from '@/app/actions/tasks';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ArrowLeft, Edit, Trash2, Mail, Phone, Globe, MapPin, Building2, CheckSquare } from 'lucide-react';
import Link from 'next/link';
import { notFound, redirect } from 'next/navigation';
import { DeleteButton } from '@/components/ui/delete-button';

interface Props {
  params: Promise<{ id: string }>;
}

export default async function BusinessDetailPage({ params }: Props) {
  const { id } = await params;
  const business = await getBusiness(parseInt(id));

  if (!business) {
    notFound();
  }

  const tasks = await getTasksByBusiness(business.id);

  async function handleDelete() {
    'use server';
    await deleteBusiness(parseInt(id));
    redirect('/dashboard/businesses');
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
          <Link href="/dashboard/businesses">
            <Button variant="ghost" size="icon">
              <ArrowLeft className="h-5 w-5" />
            </Button>
          </Link>
          <div>
            <h1 className="text-3xl font-bold text-foreground flex items-center gap-3">
              <Building2 className="h-8 w-8 text-primary" />
              {business.name}
            </h1>
          </div>
        </div>
        <div className="flex gap-2">
          <Link href={`/dashboard/businesses/${business.id}/edit`}>
            <Button variant="outline" className="gap-2 bg-transparent">
              <Edit className="h-4 w-4" />
              Edit
            </Button>
          </Link>
          <DeleteButton action={handleDelete} itemName="business" />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Contact Information</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {business.email && (
              <div className="flex items-center gap-3">
                <Mail className="h-5 w-5 text-muted-foreground" />
                <a href={`mailto:${business.email}`} className="text-primary hover:underline">
                  {business.email}
                </a>
              </div>
            )}
            {business.phone && (
              <div className="flex items-center gap-3">
                <Phone className="h-5 w-5 text-muted-foreground" />
                <a href={`tel:${business.phone}`} className="text-primary hover:underline">
                  {business.phone}
                </a>
              </div>
            )}
            {business.website && (
              <div className="flex items-center gap-3">
                <Globe className="h-5 w-5 text-muted-foreground" />
                <a href={business.website} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">
                  {business.website}
                </a>
              </div>
            )}
            {(business.address || business.city) && (
              <div className="flex items-start gap-3">
                <MapPin className="h-5 w-5 text-muted-foreground mt-0.5" />
                <div>
                  {business.address && <p>{business.address}</p>}
                  <p>
                    {[business.city, business.state, business.zip_code].filter(Boolean).join(', ')}
                  </p>
                  {business.country && <p>{business.country}</p>}
                </div>
              </div>
            )}
            {!business.email && !business.phone && !business.website && !business.address && (
              <p className="text-muted-foreground">No contact information available</p>
            )}
          </CardContent>
        </Card>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Categories</CardTitle>
            </CardHeader>
            <CardContent>
              {business.categories && business.categories.length > 0 ? (
                <div className="flex flex-wrap gap-2">
                  {business.categories.map((category) => (
                    <span
                      key={category.id}
                      className="px-3 py-1 rounded-full text-sm font-medium text-white"
                      style={{ backgroundColor: category.color }}
                    >
                      {category.name}
                    </span>
                  ))}
                </div>
              ) : (
                <p className="text-muted-foreground">No categories assigned</p>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Tags</CardTitle>
            </CardHeader>
            <CardContent>
              {business.tags && business.tags.length > 0 ? (
                <div className="flex flex-wrap gap-2">
                  {business.tags.map((tag) => (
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
      </div>

      {business.notes && (
        <Card>
          <CardHeader>
            <CardTitle>Notes</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="whitespace-pre-wrap">{business.notes}</p>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <CheckSquare className="h-5 w-5" />
            Tasks ({tasks.length})
          </CardTitle>
          <Link href={`/dashboard/tasks/new?business_id=${business.id}`}>
            <Button size="sm">Add Task</Button>
          </Link>
        </CardHeader>
        <CardContent>
          {tasks.length === 0 ? (
            <p className="text-muted-foreground text-center py-4">No tasks assigned to this business</p>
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
                    {task.person_name && (
                      <p className="text-sm text-muted-foreground">{task.person_name}</p>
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
