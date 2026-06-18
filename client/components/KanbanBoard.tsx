import { useState } from "react";
import { Plus } from "lucide-react";
import { Column, type Column as ColumnType } from "./Column";
import { type Task as TaskType } from "./TaskCard";

const DEFAULT_COLUMNS: ColumnType[] = [
  {
    id: "col-1",
    title: "Backlog teste",
    tasks: [
      {
        id: "task-1",
        title: "Design landing page",
        description: "Create mockups and wireframes",
      },
      {
        id: "task-2",
        title: "Setup database",
        description: "",
      },
    ],
  },
  {
    id: "col-2",
    title: "In Progress",
    tasks: [
      {
        id: "task-3",
        title: "Implement authentication",
        description: "User login and registration flow",
      },
    ],
  },
  {
    id: "col-3",
    title: "Done",
    tasks: [
      {
        id: "task-4",
        title: "Initialize project",
        description: "Setup React + TypeScript",
      },
    ],
  },
];

export function KanbanBoard() {
  const [columns, setColumns] = useState<ColumnType[]>(DEFAULT_COLUMNS);
  const [draggedTaskId, setDraggedTaskId] = useState<string | undefined>();

  const handleAddColumn = () => {
    const newColumn: ColumnType = {
      id: `col-${Date.now()}`,
      title: "New Column",
      tasks: [],
    };
    setColumns([...columns, newColumn]);
  };

  const handleAddTask = (columnId: string, task: TaskType) => {
    setColumns(
      columns.map((col) =>
        col.id === columnId ? { ...col, tasks: [...col.tasks, task] } : col
      )
    );
  };

  const handleDeleteTask = (columnId: string, taskId: string) => {
    setColumns(
      columns.map((col) =>
        col.id === columnId
          ? { ...col, tasks: col.tasks.filter((t) => t.id !== taskId) }
          : col
      )
    );
  };

  const handleUpdateTask = (columnId: string, task: TaskType) => {
    setColumns(
      columns.map((col) =>
        col.id === columnId
          ? {
              ...col,
              tasks: col.tasks.map((t) => (t.id === task.id ? task : t)),
            }
          : col
      )
    );
  };

  const handleDeleteColumn = (columnId: string) => {
    if (columns.length > 1) {
      setColumns(columns.filter((col) => col.id !== columnId));
    }
  };

  const handleUpdateColumnTitle = (columnId: string, title: string) => {
    setColumns(
      columns.map((col) => (col.id === columnId ? { ...col, title } : col))
    );
  };

  const handleDragStart = (e: React.DragEvent<HTMLDivElement>, taskId: string) => {
    setDraggedTaskId(taskId);
    e.dataTransfer.effectAllowed = "move";
  };

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>, targetColumnId: string) => {
    e.preventDefault();
    if (!draggedTaskId) return;

    // Find which column the task is currently in
    let sourceColumnId = "";
    let draggedTask: TaskType | undefined;

    for (const col of columns) {
      const task = col.tasks.find((t) => t.id === draggedTaskId);
      if (task) {
        sourceColumnId = col.id;
        draggedTask = task;
        break;
      }
    }

    if (!draggedTask) return;

    // If dragging within the same column, no need to update
    if (sourceColumnId === targetColumnId) {
      setDraggedTaskId(undefined);
      return;
    }

    // Remove task from source column and add to target column
    setColumns(
      columns.map((col) => {
        if (col.id === sourceColumnId) {
          return {
            ...col,
            tasks: col.tasks.filter((t) => t.id !== draggedTaskId),
          };
        }
        if (col.id === targetColumnId) {
          return {
            ...col,
            tasks: [...col.tasks, draggedTask],
          };
        }
        return col;
      })
    );

    setDraggedTaskId(undefined);
  };

  return (
    <div className="w-full h-full bg-background text-foreground p-6">
      <div className="mb-8">
        <h1 className="text-4xl font-bold mb-2">Dark Flow</h1>
        <p className="text-muted-foreground">Organize your tasks with style</p>
      </div>

      <div className="flex gap-4 overflow-x-auto pb-4">
        {columns.map((column) => (
          <Column
            key={column.id}
            column={column}
            onAddTask={handleAddTask}
            onDeleteTask={handleDeleteTask}
            onUpdateTask={handleUpdateTask}
            onDeleteColumn={handleDeleteColumn}
            onUpdateColumnTitle={handleUpdateColumnTitle}
            onDragStart={handleDragStart}
            onDragOver={handleDragOver}
            onDrop={handleDrop}
            draggedTaskId={draggedTaskId}
          />
        ))}

        {/* Add Column Button */}
        <button
          onClick={handleAddColumn}
          className="flex-shrink-0 w-80 h-40 flex items-center justify-center border-2 border-dashed border-border rounded-lg hover:border-primary hover:bg-secondary/50 transition-colors text-muted-foreground hover:text-foreground group"
        >
          <div className="flex flex-col items-center gap-2">
            <Plus size={24} className="group-hover:scale-110 transition-transform" />
            <span className="text-sm font-medium">Add column</span>
          </div>
        </button>
      </div>
    </div>
  );
}
