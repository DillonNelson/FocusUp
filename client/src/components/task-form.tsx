import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertTaskSchema, Task } from "@shared/schema";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Plus } from "lucide-react";
import { z } from "zod";

const formSchema = insertTaskSchema.extend({
  completed: z.boolean().optional().default(false),
});

type FormData = z.infer<typeof formSchema>;

interface TaskFormProps {
  onTaskAdded?: (task: Task) => void;
}

export default function TaskForm({ onTaskAdded }: TaskFormProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const form = useForm<FormData>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      title: "",
      description: "",
      dueDate: new Date().toISOString().split('T')[0],
      dueTime: "09:00",
      completed: false,
    },
  });

  const createTaskMutation = useMutation({
    mutationFn: async (data: FormData) => {
      const response = await apiRequest("POST", "/api/tasks", data);
      return response.json();
    },
    onSuccess: (task: Task) => {
      queryClient.invalidateQueries({ queryKey: ["/api/tasks"] });
      onTaskAdded?.(task);
      form.reset({
        title: "",
        description: "",
        dueDate: new Date().toISOString().split('T')[0],
        dueTime: "09:00",
        completed: false,
      });
      toast({
        title: "Task created",
        description: "Your task has been added successfully.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to create task. Please try again.",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: FormData) => {
    createTaskMutation.mutate(data);
  };

  return (
    <Card className="mb-8">
      <CardHeader>
        <CardTitle>Add New Task</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <Label htmlFor="title">Task Title</Label>
            <Input
              id="title"
              placeholder="Enter your task..."
              {...form.register("title")}
              data-testid="input-task-title"
            />
            {form.formState.errors.title && (
              <p className="text-sm text-destructive mt-1">
                {form.formState.errors.title.message}
              </p>
            )}
          </div>

          <div>
            <Label htmlFor="description">Description (Optional)</Label>
            <Textarea
              id="description"
              placeholder="Add more details about this task..."
              rows={3}
              {...form.register("description")}
              data-testid="input-task-description"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="dueDate">Due Date</Label>
              <Input
                id="dueDate"
                type="date"
                {...form.register("dueDate")}
                data-testid="input-due-date"
              />
              {form.formState.errors.dueDate && (
                <p className="text-sm text-destructive mt-1">
                  {form.formState.errors.dueDate.message}
                </p>
              )}
            </div>

            <div>
              <Label htmlFor="dueTime">Due Time</Label>
              <Input
                id="dueTime"
                type="time"
                {...form.register("dueTime")}
                data-testid="input-due-time"
              />
              {form.formState.errors.dueTime && (
                <p className="text-sm text-destructive mt-1">
                  {form.formState.errors.dueTime.message}
                </p>
              )}
            </div>
          </div>

          <Button
            type="submit"
            className="w-full bg-gradient-to-r from-orange-400 to-blue-600 hover:from-orange-500 hover:to-blue-700"
            disabled={createTaskMutation.isPending}
            data-testid="button-add-task"
          >
            {createTaskMutation.isPending ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                Adding Task...
              </>
            ) : (
              <>
                <Plus className="h-4 w-4 mr-2" />
                Add Task
              </>
            )}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
