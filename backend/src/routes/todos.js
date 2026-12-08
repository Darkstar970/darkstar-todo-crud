const express = require('express');
const pool = require('../db');

const router = express.Router();
const validId = (value) => /^\\d+$/.test(value) && Number(value) > 0;

// GET /api/todos?completed=true|false
router.get('/', async (req, res, next) => {
  try {
    const { completed } = req.query;
    if (completed !== undefined && !['true', 'false'].includes(completed)) {
      return res.status(400).json({ error: 'completed must be true or false' });
    }
    const result = completed === undefined
      ? await pool.query('SELECT * FROM todos ORDER BY created_at DESC, id DESC')
      : await pool.query('SELECT * FROM todos WHERE is_completed = $1 ORDER BY created_at DESC, id DESC', [completed === 'true']);
    res.json(result.rows);
  } catch (error) { next(error); }
});

// GET /api/todos/:id
router.get('/:id', async (req, res, next) => {
  if (!validId(req.params.id)) return res.status(400).json({ error: 'Invalid todo id' });
  try {
    const result = await pool.query('SELECT * FROM todos WHERE id = $1', [Number(req.params.id)]);
    if (!result.rowCount) return res.status(404).json({ error: 'Todo not found' });
    res.json(result.rows[0]);
  } catch (error) { next(error); }
});

// POST /api/todos
router.post('/', async (req, res, next) => {
  const title = typeof req.body.title === 'string' ? req.body.title.trim() : '';
  const description = req.body.description == null ? null : String(req.body.description).trim();
  if (!title) return res.status(400).json({ error: 'Title is required' });
  if (title.length > 255) return res.status(400).json({ error: 'Title must be 255 characters or fewer' });
  try {
    const result = await pool.query(
      'INSERT INTO todos (title, description) VALUES ($1, $2) RETURNING *',
      [title, description || null]
    );
    res.status(201).json(result.rows[0]);
  } catch (error) { next(error); }
});

// PATCH /api/todos/:id
router.patch('/:id', async (req, res, next) => {
  if (!validId(req.params.id)) return res.status(400).json({ error: 'Invalid todo id' });
  const allowed = ['title', 'description', 'is_completed'];
  const keys = Object.keys(req.body || {}).filter((key) => allowed.includes(key));
  if (!keys.length || keys.length !== Object.keys(req.body || {}).length) {
    return res.status(400).json({ error: 'Provide one or more supported fields: title, description, is_completed' });
  }
  const values = [];
  const sets = [];
  for (const key of keys) {
    let value = req.body[key];
    if (key === 'title') {
      if (typeof value !== 'string' || !value.trim()) return res.status(400).json({ error: 'Title cannot be empty' });
      value = value.trim();
      if (value.length > 255) return res.status(400).json({ error: 'Title must be 255 characters or fewer' });
    }
    if (key === 'description') value = value == null ? null : String(value).trim() || null;
    if (key === 'is_completed' && typeof value !== 'boolean') return res.status(400).json({ error: 'is_completed must be a boolean' });
    values.push(value);
    sets.push(`${key} = $${values.length}`);
  }
  values.push(Number(req.params.id));
  try {
    const result = await pool.query(
      `UPDATE todos SET ${sets.join(', ')}, updated_at = NOW() WHERE id = $${values.length} RETURNING *`,
      values
    );
    if (!result.rowCount) return res.status(404).json({ error: 'Todo not found' });
    res.json(result.rows[0]);
  } catch (error) { next(error); }
});

// DELETE /api/todos/:id
router.delete('/:id', async (req, res, next) => {
  if (!validId(req.params.id)) return res.status(400).json({ error: 'Invalid todo id' });
  try {
    const result = await pool.query('DELETE FROM todos WHERE id = $1 RETURNING id', [Number(req.params.id)]);
    if (!result.rowCount) return res.status(404).json({ error: 'Todo not found' });
    res.status(204).send();
  } catch (error) { next(error); }
});

module.exports = router;
