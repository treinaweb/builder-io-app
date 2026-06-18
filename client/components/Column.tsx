import { useState, useRef } from "react";
import { Plus, X, Edit2 } from "lucide-react";
import { TaskCard, Task } from "./TaskCard";
import { cn } from "@/lib/utils";

export interface Column {
  id: string;
  title: string;
  tasks: Task[];
}

interface ColumnProps {
  column: Column;
  onAddTask: (columnId: string, task: Task) => void;
  onDeleteTask: (columnId: string, taskId: string) => void;
  onUpdateTask: (columnId: string, task: Task) => void;
  onDeleteColumn: (columnId: string) => void;
  onUpdateColumnTitle: (columnId: string, title: string) => void;
  onDragStart: (e: React.DragEvent<HTMLDivElement>, taskId: string) => void;
  onDragOver: (e: React.DragEvent<HTMLDivElement>) => void;
  onDrop: (e: React.DragEvent<HTMLDivElement>, columnId: string) => void;
  draggedTaskId?: string;
}

export function Column({
  column,
  onAddTask,
  onDeleteTask,
  onUpdateTask,
  onDeleteColumn,
  onUpdateColumnTitle,
  onDragStart,
  onDragOver,
  onDrop,
  draggedTaskId,
}: ColumnProps) {
  const [isAddingTask, setIsAddingTask] = useState(false);
  const [newTaskTitle, setNewTaskTitle] = useState("");
  const [newTaskDescription, setNewTaskDescription] = useState("");
  const [isEditingTitle, setIsEditingTitle] = useState(false);
  const [editingTitle, setEditingTitle] = useState(column.title);
  const dropZoneRef = useRef<HTMLDivElement>(null);
  const [isOverDropZone, setIsOverDropZone] = useState(false);

  const handleAddTask = () => {
    if (newTaskTitle.trim()) {
      const newTask: Task = {
        id: `task-${Date.now()}`,
        title: newTaskTitle.trim(),
        description: newTaskDescription.trim(),
      };
      onAddTask(column.id, newTask);
      setNewTaskTitle("");
      setNewTaskDescription("");
      setIsAddingTask(false);
    }
  };

  const handleSaveTitle = () => {
    if (editingTitle.trim() && editingTitle !== column.title) {
      onUpdateColumnTitle(column.id, editingTitle.trim());
    } else {
      setEditingTitle(column.title);
    }
    setIsEditingTitle(false);
  };

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
    onDragOver(e);
    if (dropZoneRef.current) {
      setIsOverDropZone(true);
    }
  };

  const handleDragLeave = () => {
    setIsOverDropZone(false);
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsOverDropZone(false);
    onDrop(e, column.id);
  };

  return (
    <div className="flex flex-col h-full bg-secondary rounded-lg border border-border flex-shrink-0 w-80">
      {/* Header */}
      <div className="border-b border-border p-4 flex items-center justify-between gap-2">
        {isEditingTitle ? (
          <input
            autoFocus
            type="text"
            value={editingTitle}
            onChange={(e) => setEditingTitle(e.target.value)}
            onBlur={handleSaveTitle}
            onKeyDown={(e) => {
              if (e.key === "Enter") handleSaveTitle();
              if (e.key === "Escape") {
                setEditingTitle(column.title);
                setIsEditingTitle(false);
              }
            }}
            className="flex-1 bg-background border border-border rounded px-2 py-1 text-foreground font-semibold focus:outline-none focus:border-primary"
          />
        ) : (
          <>
            <div
              onClick={() => setIsEditingTitle(true)}
              className="flex-1 group cursor-pointer"
            >
              <h2 className="font-semibold text-foreground break-words italic underline text-center">
                {column.title}
              </h2>
              <p className="text-xs text-muted-foreground">
                {column.tasks.length} task{column.tasks.length !== 1 ? "s" : ""}
              </p>
            </div>
            <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
              <button
                onClick={() => setIsEditingTitle(true)}
                className="p-1.5 hover:bg-primary/20 rounded text-muted-foreground hover:text-primary transition-colors"
                title="Edit column title"
              >
                <Edit2 size={14} />
              </button>
              <button
                onClick={() => onDeleteColumn(column.id)}
                className="p-1.5 hover:bg-destructive/20 rounded text-muted-foreground hover:text-destructive transition-colors"
                title="Delete column"
              >
                <X size={14} />
              </button>
            </div>
          </>
        )}
      </div>

      {/* Tasks Container */}
      <div
        ref={dropZoneRef}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={cn(
          "flex-1 overflow-y-auto p-3 space-y-2 transition-colors",
          isOverDropZone && "bg-primary/5"
        )}
      >
        {column.tasks.length === 0 && !isAddingTask && (
          <div className="h-full flex items-center justify-center text-muted-foreground text-xs">
            No tasks yet
          </div>
        )}
        {column.tasks.map((task) => (
          <TaskCard
            key={task.id}
            task={task}
            isDragging={draggedTaskId === task.id}
            onDelete={(taskId) => onDeleteTask(column.id, taskId)}
            onUpdate={(updatedTask) => onUpdateTask(column.id, updatedTask)}
            onDragStart={(e) => onDragStart(e, task.id)}
          />
        ))}

        {/* Add Task Form */}
        {isAddingTask && (
          <div className="bg-card border border-border rounded-lg p-3 space-y-2">
            <input
              autoFocus
              type="text"
              value={newTaskTitle}
              onChange={(e) => setNewTaskTitle(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") handleAddTask();
                if (e.key === "Escape") {
                  setIsAddingTask(false);
                  setNewTaskTitle("");
                  setNewTaskDescription("");
                }
              }}
              className="w-full bg-background border border-border rounded px-2 py-1 text-foreground text-sm focus:outline-none focus:border-primary"
              placeholder="Task title..."
            />
            <textarea
              value={newTaskDescription}
              onChange={(e) => setNewTaskDescription(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Escape") {
                  setIsAddingTask(false);
                  setNewTaskTitle("");
                  setNewTaskDescription("");
                }
              }}
              className="w-full bg-background border border-border rounded px-2 py-1 text-foreground text-xs focus:outline-none focus:border-primary resize-none"
              placeholder="Description (optional)..."
              rows={2}
            />
            <div className="flex gap-2 justify-end">
              <button
                onClick={() => {
                  setIsAddingTask(false);
                  setNewTaskTitle("");
                  setNewTaskDescription("");
                }}
                className="px-2 py-1 text-xs bg-background hover:bg-secondary border border-border rounded text-foreground"
              >
                Cancel
              </button>
              <button
                onClick={handleAddTask}
                className="px-2 py-1 text-xs bg-primary hover:bg-opacity-90 rounded text-primary-foreground font-medium"
              >
                Add Task
              </button>
            </div>
          </div>
        )}

        {/* Add Task Button */}
        {!isAddingTask && (
          <button
            onClick={() => setIsAddingTask(true)}
            className="w-full flex items-center justify-center gap-2 py-2 text-xs text-muted-foreground hover:text-foreground hover:bg-background/50 rounded transition-colors border border-dashed border-border"
          >
            <Plus size={14} />
            Add task
          </button>
        )}
      </div>
    </div>
  );
}
