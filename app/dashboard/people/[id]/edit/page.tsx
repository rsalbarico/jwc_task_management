import { PersonForm } from '@/components/forms/person-form';
import { getPerson } from '@/app/actions/people';
import { getBusinesses } from '@/app/actions/businesses';
import { getTags } from '@/app/actions/tags';
import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { notFound } from 'next/navigation';

interface Props {
  params: Promise<{ id: string }>;
}

export default async function EditPersonPage({ params }: Props) {
  const { id } = await params;
  const [person, businesses, tags] = await Promise.all([
    getPerson(parseInt(id)),
    getBusinesses(),
    getTags(),
  ]);

  if (!person) {
    notFound();
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4 pt-12 lg:pt-0">
        <Link href={`/dashboard/people/${id}`}>
          <Button variant="ghost" size="icon">
            <ArrowLeft className="h-5 w-5" />
          </Button>
        </Link>
        <div>
          <h1 className="text-3xl font-bold text-foreground">Edit Person</h1>
          <p className="text-muted-foreground mt-1">Update contact information</p>
        </div>
      </div>

      <PersonForm person={person} businesses={businesses} tags={tags} />
    </div>
  );
}
