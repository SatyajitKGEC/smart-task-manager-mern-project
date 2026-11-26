import { CalendarDays, Check, Pencil, Trash2 } from "lucide-react";

function formatDate(value) {
  if (!value) return "";
  return new Date(`${value.slice(0, 10)}T00:00:00`).toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" });
}

export default function TaskItem({ task, onToggle, onEdit, onDelete }) {
  return (
    <article className={`task-item ${task.status === "Completed" ? "is-complete" : ""}`}>
      <button className={`check-button ${task.status === "Completed" ? "is-checked" : ""}`} onClick={() => onToggle(task)} aria-label={task.status === "Completed" ? "Mark as pending" : "Mark as completed"}><Check size={15} /></button>
      <div className="task-info">
        <h3>{task.title}</h3>
        {task.description && <p>{task.description}</p>}
        <div className="task-tags">
          <span className={`priority-tag priority-${task.priority.toLowerCase()}`}>{task.priority} priority</span>
          <span className={`status-tag ${task.status === "Completed" ? "status-done" : ""}`}>{task.status}</span>
          {task.dueDate && <span className="date-tag"><CalendarDays size={13} />{formatDate(task.dueDate)}</span>}
        </div>
      </div>
      <div className="task-actions">
        <button className="icon-button" onClick={() => onEdit(task)} aria-label={`Edit ${task.title}`}><Pencil size={16} /></button>
        <button className="icon-button danger-icon" onClick={() => onDelete(task._id)} aria-label={`Delete ${task.title}`}><Trash2 size={16} /></button>
      </div>
    </article>
  );
}
