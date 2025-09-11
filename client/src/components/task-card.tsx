import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Task } from "@shared/schema";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Checkbox } from "@/components/ui/checkbox";
import { Button } from "@/components/ui/button";
import { Trash2, Clock, CheckCircle, AlertTriangle, Calendar } from "lucide-react";
import { cn } from "@/lib/utils";

interface TaskCardProps {
  task: Task;
  onTaskUpdated: (task: Task) => void;
  onTaskDeleted: (taskId: string) => void;
}

export default function TaskCard({ task, onTaskUpdated, onTaskDeleted }: TaskCardProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const toggleMutation = useMutation({
    mutationFn: async () => {
      const response = await apiRequest("PATCH", `/api/tasks/${task.id}/toggle`);
      return response.json();
    },
    onSuccess: (updatedTask: Task) => {
      queryClient.invalidateQueries({ queryKey: ["/api/tasks"] });
      onTaskUpdated(updatedTask);
      toast({
        title: updatedTask.completed ? "Task completed" : "Task reopened",
        description: updatedTask.completed
          ? "Great job! Keep up the momentum."
          : "Task marked as pending.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to update task. Please try again.",
        variant: "destructive",
      });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async () => {
      await apiRequest("DELETE", `/api/tasks/${task.id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/tasks"] });
      onTaskDeleted(task.id);
      toast({
        title: "Task deleted",
        description: "The task has been removed successfully.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to delete task. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleDelete = () => {
    if (window.confirm("Are you sure you want to delete this task?")) {
      deleteMutation.mutate();
    }
  };

  const getTaskStatus = () => {
    const now = new Date();
    const taskDateTime = new Date(`${task.dueDate} ${task.dueTime}`);
    const today = new Date().toISOString().split('T')[0];
    const tomorrow = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString().split('T')[0];

    if (task.completed) {
      return { label: "Completed", icon: CheckCircle, className: "bg-green-100 text-green-800" };
    }

    if (taskDateTime < now) {
      return { label: "Overdue", icon: AlertTriangle, className: "bg-red-100 text-red-800" };
    }

    if (task.dueDate === today) {
      return { label: "Due Today", icon: Clock, className: "bg-orange-100 text-orange-800" };
    }

    if (task.dueDate === tomorrow) {
      return { label: "Tomorrow", icon: Calendar, className: "bg-blue-100 text-blue-800" };
    }

    return { label: "This Week", icon: Clock, className: "bg-gray-100 text-gray-800" };
  };

  const status = getTaskStatus();
  const StatusIcon = status.icon;

  return (
    <div
      className={cn(
        "task-card bg-card rounded-lg border border-border p-4 transition-all duration-200 hover:shadow-md hover:-translate-y-0.5",
        task.completed && "task-completed opacity-60"
      )}
    >
      <div className="flex items-start gap-4">
        <Checkbox
          checked={task.completed}
          onCheckedChange={() => toggleMutation.mutate()}
          disabled={toggleMutation.isPending}
          className="mt-1"
          data-testid={`checkbox-task-${task.id}`}
        />

        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between mb-2">
            <h4
              className={cn(
                "font-medium text-foreground",
                task.completed && "line-through"
              )}
              data-testid={`text-task-title-${task.id}`}
            >
              {task.title}
            </h4>
            <span className="text-sm text-muted-foreground" data-testid={`text-due-time-${task.id}`}>
              {task.dueTime}
            </span>
          </div>

          {task.description && (
            <p className="text-sm text-muted-foreground mb-2" data-testid={`text-task-description-${task.id}`}>
              {task.description}
            </p>
          )}

          <div className="flex items-center justify-between">
            <span
              className={cn(
                "inline-flex items-center px-2 py-1 rounded-full text-xs font-medium",
                status.className
              )}
              data-testid={`status-badge-${task.id}`}
            >
              <StatusIcon className="w-3 h-3 mr-1" />
              {status.label}
            </span>

            <Button
              variant="ghost"
              size="sm"
              onClick={handleDelete}
              disabled={deleteMutation.isPending}
              className="text-destructive hover:text-destructive hover:bg-destructive/10 p-1 h-auto"
              data-testid={`button-delete-task-${task.id}`}
            >
              {deleteMutation.isPending ? (
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-destructive"></div>
              ) : (
                <Trash2 className="h-4 w-4" />
              )}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
