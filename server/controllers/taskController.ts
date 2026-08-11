import { Response } from 'express';
import Task from '../models/Task.js';
import { getIsConnected } from '../config/db.js';
import { memoryStore } from '../memoryStore.js';
import { AuthenticatedRequest } from '../middleware/authMiddleware.js';

// @desc Get all tasks for logged in user
// @route GET /api/tasks
export const getTasks = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user?.id;
    if (!userId) {
      res.status(401).json({ message: 'User not authenticated.' });
      return;
    }

    if (getIsConnected()) {
      const tasks = await Task.find({ user: userId }).sort({ createdAt: -1 });
      res.json(tasks);
    } else {
      const tasks = memoryStore.getTasksForUser(userId);
      // sort latest first
      const sorted = [...tasks].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      res.json(sorted);
    }
  } catch (error) {
    console.error('getTasks error:', error);
    res.status(500).json({ message: 'Failed to retrieve tasks.' });
  }
};

// @desc Create a new task
// @route POST /api/tasks
export const createTask = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user?.id;
    if (!userId) {
      res.status(401).json({ message: 'User not authenticated.' });
      return;
    }

    const { title, description, priority, status, dueDate } = req.body;

    if (!title || !title.trim()) {
      res.status(400).json({ message: 'Task title is required.' });
      return;
    }

    if (!dueDate) {
      res.status(400).json({ message: 'Due date is required.' });
      return;
    }

    const validPriorities = ['Low', 'Medium', 'High'];
    const validStatuses = ['Pending', 'In Progress', 'Completed'];

    const taskPriority = validPriorities.includes(priority) ? priority : 'Medium';
    const taskStatus = validStatuses.includes(status) ? status : 'Pending';

    if (getIsConnected()) {
      const task = await Task.create({
        title: title.trim(),
        description: (description || '').trim(),
        priority: taskPriority,
        status: taskStatus,
        dueDate,
        user: userId,
      });
      res.status(201).json(task);
    } else {
      const task = memoryStore.createTask(userId, {
        title: title.trim(),
        description: (description || '').trim(),
        priority: taskPriority,
        status: taskStatus,
        dueDate,
      });
      res.status(201).json(task);
    }
  } catch (error) {
    console.error('createTask error:', error);
    res.status(500).json({ message: 'Failed to create task.' });
  }
};

// @desc Update task
// @route PUT /api/tasks/:id
export const updateTask = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user?.id;
    const taskId = req.params.id;

    if (!userId) {
      res.status(401).json({ message: 'User not authenticated.' });
      return;
    }

    const { title, description, priority, status, dueDate } = req.body;

    if (getIsConnected()) {
      const task = await Task.findById(taskId);

      if (!task) {
        res.status(404).json({ message: 'Task not found.' });
        return;
      }

      if (task.user.toString() !== userId) {
        res.status(403).json({ message: 'Not authorized to update this task.' });
        return;
      }

      if (title !== undefined) task.title = title.trim();
      if (description !== undefined) task.description = description.trim();
      if (priority !== undefined) task.priority = priority;
      if (status !== undefined) task.status = status;
      if (dueDate !== undefined) task.dueDate = dueDate;

      const updatedTask = await task.save();
      res.json(updatedTask);
    } else {
      const existing = memoryStore.getTaskById(taskId);
      if (!existing) {
        res.status(404).json({ message: 'Task not found.' });
        return;
      }

      if (existing.user !== userId) {
        res.status(403).json({ message: 'Not authorized to update this task.' });
        return;
      }

      const updated = memoryStore.updateTask(taskId, userId, {
        ...(title !== undefined && { title: title.trim() }),
        ...(description !== undefined && { description: description.trim() }),
        ...(priority !== undefined && { priority }),
        ...(status !== undefined && { status }),
        ...(dueDate !== undefined && { dueDate }),
      });

      res.json(updated);
    }
  } catch (error) {
    console.error('updateTask error:', error);
    res.status(500).json({ message: 'Failed to update task.' });
  }
};

// @desc Delete task
// @route DELETE /api/tasks/:id
export const deleteTask = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user?.id;
    const taskId = req.params.id;

    if (!userId) {
      res.status(401).json({ message: 'User not authenticated.' });
      return;
    }

    if (getIsConnected()) {
      const task = await Task.findById(taskId);

      if (!task) {
        res.status(404).json({ message: 'Task not found.' });
        return;
      }

      if (task.user.toString() !== userId) {
        res.status(403).json({ message: 'Not authorized to delete this task.' });
        return;
      }

      await task.deleteOne();
      res.json({ message: 'Task removed successfully.', id: taskId });
    } else {
      const existing = memoryStore.getTaskById(taskId);
      if (!existing) {
        res.status(404).json({ message: 'Task not found.' });
        return;
      }

      if (existing.user !== userId) {
        res.status(403).json({ message: 'Not authorized to delete this task.' });
        return;
      }

      memoryStore.deleteTask(taskId, userId);
      res.json({ message: 'Task removed successfully.', id: taskId });
    }
  } catch (error) {
    console.error('deleteTask error:', error);
    res.status(500).json({ message: 'Failed to delete task.' });
  }
};

// @desc Mark task as completed
// @route PATCH /api/tasks/:id/complete
export const completeTask = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user?.id;
    const taskId = req.params.id;

    if (!userId) {
      res.status(401).json({ message: 'User not authenticated.' });
      return;
    }

    if (getIsConnected()) {
      const task = await Task.findById(taskId);

      if (!task) {
        res.status(404).json({ message: 'Task not found.' });
        return;
      }

      if (task.user.toString() !== userId) {
        res.status(403).json({ message: 'Not authorized to complete this task.' });
        return;
      }

      task.status = 'Completed';
      const updatedTask = await task.save();
      res.json(updatedTask);
    } else {
      const existing = memoryStore.getTaskById(taskId);
      if (!existing) {
        res.status(404).json({ message: 'Task not found.' });
        return;
      }

      if (existing.user !== userId) {
        res.status(403).json({ message: 'Not authorized to complete this task.' });
        return;
      }

      const updated = memoryStore.updateTask(taskId, userId, { status: 'Completed' });
      res.json(updated);
    }
  } catch (error) {
    console.error('completeTask error:', error);
    res.status(500).json({ message: 'Failed to mark task completed.' });
  }
};
