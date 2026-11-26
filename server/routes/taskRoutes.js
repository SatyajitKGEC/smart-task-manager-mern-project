import { Router } from "express";
import mongoose from "mongoose";
import Task from "../models/Task.js";
import protect from "../middleware/auth.js";

const router = Router();
router.use(protect);

const priorities = ["Low", "Medium", "High"];
const statuses = ["Pending", "Completed"];

function validateTask(body, partial = false) {
  const update = {};
  if (!partial || body.title !== undefined) {
    const title = String(body.title || "").trim();
    if (!title) return { error: "Task title is required." };
    if (title.length > 120) return { error: "Task title cannot exceed 120 characters." };
    update.title = title;
  }
  if (!partial || body.description !== undefined) {
    const description = String(body.description || "").trim();
    if (description.length > 1000) return { error: "Description cannot exceed 1000 characters." };
    update.description = description;
  }
  if (!partial || body.priority !== undefined) {
    const priority = body.priority || "Medium";
    if (!priorities.includes(priority)) return { error: "Choose a valid priority." };
    update.priority = priority;
  }
  if (body.status !== undefined || !partial) {
    const status = body.status || "Pending";
    if (!statuses.includes(status)) return { error: "Choose a valid status." };
    update.status = status;
  }
  if (body.dueDate !== undefined || !partial) {
    if (!body.dueDate) update.dueDate = null;
    else {
      const date = new Date(body.dueDate);
      if (Number.isNaN(date.getTime())) return { error: "Enter a valid due date." };
      update.dueDate = date;
    }
  }
  return { update };
}

router.get("/", async (req, res, next) => {
  try {
    const tasks = await Task.find({ user: req.userId }).sort({ createdAt: -1 });
    res.json(tasks);
  } catch (error) { next(error); }
});

router.post("/", async (req, res, next) => {
  try {
    const { error, update } = validateTask(req.body);
    if (error) return res.status(400).json({ message: error });
    const task = await Task.create({ ...update, user: req.userId });
    res.status(201).json(task);
  } catch (error) { next(error); }
});

router.put("/:id", async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: "Invalid task ID." });
    const { error, update } = validateTask(req.body, true);
    if (error) return res.status(400).json({ message: error });
    if (!Object.keys(update).length) return res.status(400).json({ message: "No valid fields supplied." });

    const task = await Task.findOneAndUpdate(
      { _id: req.params.id, user: req.userId },
      { $set: update },
      { new: true, runValidators: true }
    );
    if (!task) return res.status(404).json({ message: "Task not found." });
    res.json(task);
  } catch (error) { next(error); }
});

router.delete("/:id", async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: "Invalid task ID." });
    const task = await Task.findOneAndDelete({ _id: req.params.id, user: req.userId });
    if (!task) return res.status(404).json({ message: "Task not found." });
    res.json({ message: "Task deleted successfully." });
  } catch (error) { next(error); }
});

export default router;
