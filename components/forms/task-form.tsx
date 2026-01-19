'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { createTask, updateTask } from '@/app/actions/tasks';
import type { Task, Business, Person } from '@/lib/types';

interface TaskFormProps {
  task?: Task;
  businesses: Business[];
  people: Person[];
  defaultBusinessId?: string;
  defaultPersonId?: string;
}

export function TaskForm({ task, businesses, people, defaultBusinessId, defaultPersonId }: TaskFormProps) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [selectedBusiness, setSelectedBusiness] = useState<string>(
    task?.business_id?.toString() || defaultBusinessId || ''
  );
  const [selectedPerson, setSelectedPerson] = useState<string>(
    task?.person_id?.toString() || defaultPersonId || ''
  );
  const [selectedStatus, setSelectedStatus] = useState(task?.status || 'pending');
  const [selectedPriority, setSelectedPriority] = useState(task?.priority || 'medium');

  // Filter people based on selected business
  const filteredPeople = selectedBusiness
    ? people.filter((p) => p.business_id?.toString() === selectedBusiness || !p.business_id)
    : people;

  async function handleSubmit(formData: FormData) {
    setIsLoading(true);
    setError(null);

    formData.set('status', selectedStatus);
    formData.set('priority', selectedPriority);
    if (selectedBusiness) formData.set('business_id', selectedBusiness);
    if (selectedPerson) formData.set('person_id', selectedPerson);

    const result = task
      ? await updateTask(task.id, formData)
      : await createTask(formData);

    if (result.error) {
      setError(result.error);
      setIsLoading(false);
    } else {
      router.push('/dashboard/tasks');
      router.refresh();
    }
  }

  return (
    <form action={handleSubmit} className="space-y-6">
      {error && (
        <div className="p-3 text-sm text-destructive bg-destructive/10 rounded-md">
          {error}
        </div>
      )}

      <Card>
        <CardHeader>
          <CardTitle>Task Details</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="title">Task Title *</Label>
            <Input
              id="title"
              name="title"
              defaultValue={task?.title}
              required
              placeholder="Enter task title"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              name="description"
              defaultValue={task?.description || ''}
              placeholder="Describe the task..."
              rows={4}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label>Status</Label>
              <Select value={selectedStatus} onValueChange={setSelectedStatus}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="in_progress">In Progress</SelectItem>
                  <SelectItem value="completed">Completed</SelectItem>
                  <SelectItem value="cancelled">Cancelled</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Priority</Label>
              <Select value={selectedPriority} onValueChange={setSelectedPriority}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="low">Low</SelectItem>
                  <SelectItem value="medium">Medium</SelectItem>
                  <SelectItem value="high">High</SelectItem>
                  <SelectItem value="urgent">Urgent</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="due_date">Due Date</Label>
              <Input
                id="due_date"
                name="due_date"
                type="date"
                defaultValue={task?.due_date ? task.due_date.split('T')[0] : ''}
              />
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Assignment</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Business</Label>
              <Select value={selectedBusiness} onValueChange={(value) => {
                setSelectedBusiness(value);
                // Reset person if they don't belong to the new business
                if (value && selectedPerson) {
                  const person = people.find(p => p.id.toString() === selectedPerson);
                  if (person?.business_id && person.business_id.toString() !== value) {
                    setSelectedPerson('');
                  }
                }
              }}>
                <SelectTrigger>
                  <SelectValue placeholder="Select a business (optional)" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">No Business</SelectItem>
                  {businesses.map((business) => (
                    <SelectItem key={business.id} value={business.id.toString()}>
                      {business.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Person</Label>
              <Select value={selectedPerson} onValueChange={setSelectedPerson}>
                <SelectTrigger>
                  <SelectValue placeholder="Select a person (optional)" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">No Person</SelectItem>
                  {filteredPeople.map((person) => (
                    <SelectItem key={person.id} value={person.id.toString()}>
                      {person.first_name} {person.last_name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="flex gap-4">
        <Button type="submit" disabled={isLoading}>
          {isLoading ? 'Saving...' : task ? 'Update Task' : 'Create Task'}
        </Button>
        <Button type="button" variant="outline" onClick={() => router.back()}>
          Cancel
        </Button>
      </div>
    </form>
  );
}
