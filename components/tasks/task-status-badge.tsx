'use client';

import { updateTaskStatus } from '@/app/actions/tasks';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useRouter } from 'next/navigation';

interface TaskStatusBadgeProps {
  taskId: number;
  currentStatus: string;
}

const statusOptions = [
  { value: 'pending', label: 'Pending' },
  { value: 'in_progress', label: 'In Progress' },
  { value: 'completed', label: 'Completed' },
  { value: 'cancelled', label: 'Cancelled' },
];

export function TaskStatusBadge({ taskId, currentStatus }: TaskStatusBadgeProps) {
  const router = useRouter();

  async function handleStatusChange(newStatus: string) {
    await updateTaskStatus(taskId, newStatus);
    router.refresh();
  }

  return (
    <Select value={currentStatus} onValueChange={handleStatusChange}>
      <SelectTrigger 
        className="h-7 text-xs w-auto"
        onClick={(e) => e.preventDefault()}
      >
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {statusOptions.map((option) => (
          <SelectItem key={option.value} value={option.value}>
            {option.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
