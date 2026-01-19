import { BusinessForm } from '@/components/forms/business-form';
import { getBusiness } from '@/app/actions/businesses';
import { getCategories } from '@/app/actions/categories';
import { getTags } from '@/app/actions/tags';
import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { notFound } from 'next/navigation';

interface Props {
  params: Promise<{ id: string }>;
}

export default async function EditBusinessPage({ params }: Props) {
  const { id } = await params;
  const [business, categories, tags] = await Promise.all([
    getBusiness(parseInt(id)),
    getCategories(),
    getTags(),
  ]);

  if (!business) {
    notFound();
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4 pt-12 lg:pt-0">
        <Link href={`/dashboard/businesses/${id}`}>
          <Button variant="ghost" size="icon">
            <ArrowLeft className="h-5 w-5" />
          </Button>
        </Link>
        <div>
          <h1 className="text-3xl font-bold text-foreground">Edit Business</h1>
          <p className="text-muted-foreground mt-1">Update business information</p>
        </div>
      </div>

      <BusinessForm business={business} categories={categories} tags={tags} />
    </div>
  );
}
