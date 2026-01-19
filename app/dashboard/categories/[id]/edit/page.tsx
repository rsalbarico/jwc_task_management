import { CategoryForm } from '@/components/forms/category-form';
import { getCategory } from '@/app/actions/categories';
import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { notFound } from 'next/navigation';

interface Props {
  params: Promise<{ id: string }>;
}

export default async function EditCategoryPage({ params }: Props) {
  const { id } = await params;
  const category = await getCategory(parseInt(id));

  if (!category) {
    notFound();
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4 pt-12 lg:pt-0">
        <Link href="/dashboard/categories">
          <Button variant="ghost" size="icon">
            <ArrowLeft className="h-5 w-5" />
          </Button>
        </Link>
        <div>
          <h1 className="text-3xl font-bold text-foreground">Edit Category</h1>
          <p className="text-muted-foreground mt-1">Update category details</p>
        </div>
      </div>

      <CategoryForm category={category} />
    </div>
  );
}
