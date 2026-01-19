import { BusinessForm } from '@/components/forms/business-form';
import { getCategories } from '@/app/actions/categories';
import { getTags } from '@/app/actions/tags';
import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';

export default async function NewBusinessPage() {
  const [categories, tags] = await Promise.all([getCategories(), getTags()]);

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4 pt-12 lg:pt-0">
        <Link href="/dashboard/businesses">
          <Button variant="ghost" size="icon">
            <ArrowLeft className="h-5 w-5" />
          </Button>
        </Link>
        <div>
          <h1 className="text-3xl font-bold text-foreground">New Business</h1>
          <p className="text-muted-foreground mt-1">Add a new business contact</p>
        </div>
      </div>

      <BusinessForm categories={categories} tags={tags} />
    </div>
  );
}
