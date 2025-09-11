import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Task } from "@shared/schema";
import TaskForm from "@/components/task-form";
import TaskList from "@/components/task-list";
import TaskStats from "@/components/task-stats";
import { useLocalStorage } from "@/hooks/use-local-storage";

type FilterType = "all" | "pending" | "completed" | "today";

export default function Home() {
  const [filter, setFilter] = useState<FilterType>("all");
  
  // Fetch tasks from server
  const { data: serverTasks = [], isLoading } = useQuery<Task[]>({
    queryKey: ["/api/tasks"],
  });

  // Sync with local storage for offline functionality
  const [localTasks, setLocalTasks] = useLocalStorage<Task[]>("focus-up-tasks", []);

  // Use server tasks when available, fall back to local storage
  const tasks = serverTasks.length > 0 ? serverTasks : localTasks;

  // Filter tasks based on current filter
  const filteredTasks = tasks.filter((task) => {
    switch (filter) {
      case "pending":
        return !task.completed;
      case "completed":
        return task.completed;
      case "today": {
        const today = new Date().toISOString().split('T')[0];
        return task.dueDate === today;
      }
      default:
        return true;
    }
  });

  // Group tasks by time periods
  const today = new Date().toISOString().split('T')[0];
  const tomorrow = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString().split('T')[0];

  const todayTasks = filteredTasks.filter(task => task.dueDate === today);
  const tomorrowTasks = filteredTasks.filter(task => task.dueDate === tomorrow);
  const laterTasks = filteredTasks.filter(task => task.dueDate > tomorrow);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading tasks...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-6 max-w-4xl">
      {/* Header */}
      <header className="text-center mb-8">
        <h1 className="text-6xl font-cursive font-bold gradient-title mb-2">Focus Up</h1>
        <p className="text-muted-foreground text-lg">Stay focused on what matters most</p>
      </header>

      {/* Task Form */}
      <TaskForm onTaskAdded={(task) => setLocalTasks([...localTasks, task])} />

      {/* Task Stats */}
      <TaskStats tasks={tasks} />

      {/* Task Filters */}
      <div className="flex flex-wrap gap-3 mb-6">
        <button
          className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
            filter === "all"
              ? "bg-primary text-primary-foreground"
              : "bg-muted text-muted-foreground hover:bg-accent"
          }`}
          onClick={() => setFilter("all")}
          data-testid="filter-all"
        >
          All Tasks
        </button>
        <button
          className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
            filter === "pending"
              ? "bg-primary text-primary-foreground"
              : "bg-muted text-muted-foreground hover:bg-accent"
          }`}
          onClick={() => setFilter("pending")}
          data-testid="filter-pending"
        >
          Pending
        </button>
        <button
          className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
            filter === "completed"
              ? "bg-primary text-primary-foreground"
              : "bg-muted text-muted-foreground hover:bg-accent"
          }`}
          onClick={() => setFilter("completed")}
          data-testid="filter-completed"
        >
          Completed
        </button>
        <button
          className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
            filter === "today"
              ? "bg-primary text-primary-foreground"
              : "bg-muted text-muted-foreground hover:bg-accent"
          }`}
          onClick={() => setFilter("today")}
          data-testid="filter-today"
        >
          Due Today
        </button>
      </div>

      {/* Task Lists or Empty State */}
      {tasks.length === 0 ? (
        <div className="text-center py-12">
          <div className="text-6xl mb-4">📋</div>
          <h3 className="text-xl font-medium text-foreground mb-2">No tasks yet</h3>
          <p className="text-muted-foreground mb-6">Start by adding your first task to get organized!</p>
        </div>
      ) : (
        <div className="space-y-6">
          {todayTasks.length > 0 && (
            <TaskList
              title="Today's Tasks"
              tasks={todayTasks}
              count={todayTasks.length}
              onTaskUpdated={(task) => {
                const updatedTasks = localTasks.map(t => t.id === task.id ? task : t);
                setLocalTasks(updatedTasks);
              }}
              onTaskDeleted={(taskId) => {
                const updatedTasks = localTasks.filter(t => t.id !== taskId);
                setLocalTasks(updatedTasks);
              }}
            />
          )}

          {tomorrowTasks.length > 0 && (
            <TaskList
              title="Tomorrow's Tasks"
              tasks={tomorrowTasks}
              count={tomorrowTasks.length}
              onTaskUpdated={(task) => {
                const updatedTasks = localTasks.map(t => t.id === task.id ? task : t);
                setLocalTasks(updatedTasks);
              }}
              onTaskDeleted={(taskId) => {
                const updatedTasks = localTasks.filter(t => t.id !== taskId);
                setLocalTasks(updatedTasks);
              }}
            />
          )}

          {laterTasks.length > 0 && (
            <TaskList
              title="Later This Week"
              tasks={laterTasks}
              count={laterTasks.length}
              onTaskUpdated={(task) => {
                const updatedTasks = localTasks.map(t => t.id === task.id ? task : t);
                setLocalTasks(updatedTasks);
              }}
              onTaskDeleted={(taskId) => {
                const updatedTasks = localTasks.filter(t => t.id !== taskId);
                setLocalTasks(updatedTasks);
              }}
            />
          )}
        </div>
      )}
    </div>
  );
}
