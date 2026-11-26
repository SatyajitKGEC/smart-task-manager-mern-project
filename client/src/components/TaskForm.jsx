import { useEffect, useState } from "react";
import { CalendarDays, Plus, Save, X } from "lucide-react";

const blank = { title: "", description: "", priority: "Medium", dueDate: "" };

export default function TaskForm({ editingTask, onSave, onCancel }) {
  const [form, setForm] = useState(blank);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setForm(editingTask ? {
      title: editingTask.title,
      description: editingTask.description || "",
      priority: editingTask.priority || "Medium",
      dueDate: editingTask.dueDate ? editingTask.dueDate.slice(0, 10) : ""
    } : blank);
  }, [editingTask]);

  function change(event) {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  }

  async function submit(event) {
    event.preventDefault();
    setSaving(true);
    const ok = await onSave(form);
    setSaving(false);
    if (ok) setForm(blank);
  }

  return (
    <form className="panel task-form" onSubmit={submit}>
      <div className="panel-heading">
        <div><span className="eyebrow">{editingTask ? "MAKE A CHANGE" : "GET IT OUT OF YOUR HEAD"}</span><h2>{editingTask ? "Edit task" : "Add a task"}</h2></div>
        {editingTask && <button type="button" className="icon-button" onClick={onCancel} aria-label="Cancel editing"><X size={18} /></button>}
      </div>
      <label className="form-label">Task title<input className="input" name="title" value={form.title} onChange={change} placeholder="What needs to get done?" maxLength="120" required /></label>
      <label className="form-label">Description <span className="optional">Optional</span><textarea className="input textarea" name="description" value={form.description} onChange={change} placeholder="Add a little context…" rows="4" maxLength="1000" /></label>
      <div className="form-two">
        <label className="form-label">Priority<select className="input" name="priority" value={form.priority} onChange={change}><option>Low</option><option>Medium</option><option>High</option></select></label>
        <label className="form-label">Due date<div className="date-field"><CalendarDays size={16} /><input className="input" type="date" name="dueDate" value={form.dueDate} onChange={change} /></div></label>
      </div>
      <button className="button button-primary button-wide" disabled={saving}>{editingTask ? <Save size={17} /> : <Plus size={18} />}{saving ? "Saving…" : editingTask ? "Save changes" : "Add task"}</button>
    </form>
  );
}
