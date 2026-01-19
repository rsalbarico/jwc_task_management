import { PersonForm } from '@/components/forms/person-form';
import { getBusinesses } from '@/app/actions/businesses';
import { getTags } from '@/app/actions/tags';
import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';

export default async function NewPersonPage() {
  const [businesses, tags] = await Promise.all([getBusinesses(), getTags()]);

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4 pt-12 lg:pt-0">
        <Link href="/dashboard/people">
          <Button variant="ghost" size="icon">
            <ArrowLeft className="h-5 w-5" />
          </Button>
        </Link>
        <div>
          <h1 className="text-3xl font-bold text-foreground">New Person</h1>
          <p className="text-muted-foreground mt-1">Add a new contact</p>
        </div>
      </div>

      <PersonForm businesses={businesses} tags={tags} />
    </div>
  );
}
