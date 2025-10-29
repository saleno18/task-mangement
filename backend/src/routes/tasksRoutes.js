const express = require('express');
const { body, validationResult } = require('express-validator');
const router = express.Router();
const auth = require('../middleware/authMiddleware');

const Task = require('../models/Task');

// POST /api/tasks - create
router.post('/', [
  auth,
  body('title').trim().notEmpty().withMessage('Title is required'),
  body('category').optional().isIn(['Work', 'Personal', 'Urgent']).withMessage('Invalid category'),
  body('priority').optional().isIn(['Low', 'Medium', 'High']).withMessage('Invalid priority')
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

  try {
    const { title, description, dueDate, completed, category, priority } = req.body;
    const task = new Task({
      user: req.user.id,
      title,
      description: description || '',
      dueDate: dueDate || null,
      completed: completed || false,
      category: category || 'Personal',
      priority: priority || 'Medium'
    });
    await task.save();
    res.json(task);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
});

// GET /api/tasks - list with optional query: q (search), completed, sort, limit
router.get('/', auth, async (req, res) => {
  try {
    const { q, completed, sort = '-createdAt', limit = 50 } = req.query;
    let filter = { user: req.user.id };

    if (typeof completed !== 'undefined') {
      filter.completed = completed === 'true';
    }

    if (q) {
      const regex = new RegExp(q, 'i');
      filter.$or = [{ title: regex }, { description: regex }];
    }

    const tasks = await Task.find(filter).sort(sort).limit(parseInt(limit));
    res.json(tasks);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
});

// PUT /api/tasks/:id - update
router.put('/:id', [
  auth,
  body('category').optional().isIn(['Work', 'Personal', 'Urgent']).withMessage('Invalid category'),
  body('priority').optional().isIn(['Low', 'Medium', 'High']).withMessage('Invalid priority')
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

  try {
    const task = await Task.findById(req.params.id);
    if (!task) return res.status(404).json({ message: 'Task not found' });
    if (task.user.toString() !== req.user.id) return res.status(403).json({ message: 'Unauthorized' });

    const updates = (({ title, description, completed, dueDate, category, priority }) => ({ title, description, completed, dueDate, category, priority }))(req.body);
    Object.keys(updates).forEach(k => updates[k] === undefined ? delete updates[k] : null);

    const updated = await Task.findByIdAndUpdate(req.params.id, { $set: updates }, { new: true });
    res.json(updated);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
});

// DELETE /api/tasks/:id
router.delete('/:id', auth, async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) return res.status(404).json({ message: 'Task not found' });
    if (task.user.toString() !== req.user.id) return res.status(403).json({ message: 'Unauthorized' });

    await task.remove();
    res.json({ message: 'Task removed' });
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
});

module.exports = router;
