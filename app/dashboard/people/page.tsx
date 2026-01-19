import { getPeople } from '@/app/actions/people';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Plus, Users, Mail, Phone, Building2 } from 'lucide-react';
import Link from 'next/link';

export default async function PeoplePage() {
  const people = await getPeople();

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pt-12 lg:pt-0">
        <div>
          <h1 className="text-3xl font-bold text-foreground">People</h1>
          <p className="text-muted-foreground mt-1">Manage your contacts</p>
        </div>
        <Link href="/dashboard/people/new">
          <Button className="gap-2">
            <Plus className="h-4 w-4" />
            Add Person
          </Button>
        </Link>
      </div>

      {people.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-16">
            <Users className="h-12 w-12 text-muted-foreground mb-4" />
            <h3 className="text-lg font-medium text-foreground">No people yet</h3>
            <p className="text-muted-foreground mb-4">Get started by adding your first contact</p>
            <Link href="/dashboard/people/new">
              <Button>Add Person</Button>
            </Link>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {people.map((person) => (
            <Link key={person.id} href={`/dashboard/people/${person.id}`}>
              <Card className="hover:shadow-md transition-shadow cursor-pointer h-full">
                <CardHeader className="pb-3">
                  <CardTitle className="text-lg flex items-center gap-2">
                    <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary font-semibold">
                      {person.first_name[0]}{person.last_name[0]}
                    </div>
                    <div>
                      <p>{person.first_name} {person.last_name}</p>
                      {person.job_title && (
                        <p className="text-sm font-normal text-muted-foreground">{person.job_title}</p>
                      )}
                    </div>
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-2">
                  {person.email && (
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <Mail className="h-4 w-4" />
                      <span className="truncate">{person.email}</span>
                    </div>
                  )}
                  {person.phone && (
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <Phone className="h-4 w-4" />
                      <span>{person.phone}</span>
                    </div>
                  )}
                  {(person as unknown as { business_name?: string }).business_name && (
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <Building2 className="h-4 w-4" />
                      <span>{(person as unknown as { business_name: string }).business_name}</span>
                    </div>
                  )}
                  {person.tags && person.tags.length > 0 && (
                    <div className="flex flex-wrap gap-1 mt-3">
                      {person.tags.map((tag) => (
                        <span
                          key={tag.id}
                          className="px-2 py-0.5 rounded-full text-xs font-medium border"
                          style={{ borderColor: tag.color, color: tag.color }}
                        >
                          {tag.name}
                        </span>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
