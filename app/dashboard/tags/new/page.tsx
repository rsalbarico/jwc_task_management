import { TagForm } from '@/components/forms/tag-form';
import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';

export default function NewTagPage() {
  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4 pt-12 lg:pt-0">
        <Link href="/dashboard/tags">
          <Button variant="ghost" size="icon">
            <ArrowLeft className="h-5 w-5" />
          </Button>
        </Link>
        <div>
          <h1 className="text-3xl font-bold text-foreground">New Tag</h1>
          <p className="text-muted-foreground mt-1">Create a new tag</p>
        </div>
      </div>

      <TagForm />
    </div>
  );
}
