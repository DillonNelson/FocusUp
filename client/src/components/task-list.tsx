import { Task } from "@shared/schema";
import TaskCard from "./task-card";

interface TaskListProps {
  title: string;
  tasks: Task[];
  count: number;
  onTaskUpdated: (task: Task) => void;
  onTaskDeleted: (taskId: string) => void;
}

export default function TaskList({
  title,
  tasks,
  count,
  onTaskUpdated,
  onTaskDeleted,
}: TaskListProps) {
  return (
    <div className="task-section">
      <h3 className="text-lg font-semibold text-foreground mb-4 flex items-center">
        <span className="time-indicator pl-4">{title}</span>
        <span className="ml-auto text-sm text-muted-foreground">
          {count} {count === 1 ? "task" : "tasks"}
        </span>
      </h3>

      <div className="space-y-3">
        {tasks.map((task) => (
          <TaskCard
            key={task.id}
            task={task}
            onTaskUpdated={onTaskUpdated}
            onTaskDeleted={onTaskDeleted}
          />
        ))}
      </div>
    </div>
  );
}
