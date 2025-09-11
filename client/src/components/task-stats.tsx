import { Task } from "@shared/schema";
import { Card, CardContent } from "@/components/ui/card";

interface TaskStatsProps {
  tasks: Task[];
}

export default function TaskStats({ tasks }: TaskStatsProps) {
  const totalTasks = tasks.length;
  const completedTasks = tasks.filter((task) => task.completed).length;
  const pendingTasks = totalTasks - completedTasks;

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
      <Card>
        <CardContent className="pt-6 text-center">
          <div className="text-2xl font-bold text-orange-500" data-testid="stats-total">
            {totalTasks}
          </div>
          <div className="text-sm text-muted-foreground">Total Tasks</div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="pt-6 text-center">
          <div className="text-2xl font-bold text-blue-500" data-testid="stats-pending">
            {pendingTasks}
          </div>
          <div className="text-sm text-muted-foreground">Pending</div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="pt-6 text-center">
          <div className="text-2xl font-bold text-green-500" data-testid="stats-completed">
            {completedTasks}
          </div>
          <div className="text-sm text-muted-foreground">Completed</div>
        </CardContent>
      </Card>
    </div>
  );
}
