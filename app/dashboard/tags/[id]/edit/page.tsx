import { TagForm } from '@/components/forms/tag-form';
import { getTag } from '@/app/actions/tags';
import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { notFound } from 'next/navigation';

interface Props {
  params: Promise<{ id: string }>;
}

export default async function EditTagPage({ params }: Props) {
  const { id } = await params;
  const tag = await getTag(parseInt(id));

  if (!tag) {
    notFound();
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4 pt-12 lg:pt-0">
        <Link href="/dashboard/tags">
          <Button variant="ghost" size="icon">
            <ArrowLeft className="h-5 w-5" />
          </Button>
        </Link>
        <div>
          <h1 className="text-3xl font-bold text-foreground">Edit Tag</h1>
          <p className="text-muted-foreground mt-1">Update tag details</p>
        </div>
      </div>

      <TagForm tag={tag} />
    </div>
  );
}
