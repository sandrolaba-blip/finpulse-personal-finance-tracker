const db = require('../config/db');

// GET /api/goals
exports.getAllGoals = async (req, res, next) => {
  try {
    const result = await db.query(`
      SELECT
        id,
        name,
        target_amount::float AS target_amount,
        current_amount::float AS current_amount,
        TO_CHAR(deadline, 'YYYY-MM-DD') AS deadline,
        color,
        created_at
      FROM savings_goals
      ORDER BY created_at ASC
    `);
    res.json(result.rows);
  } catch (err) {
    next(err);
  }
};

// POST /api/goals
exports.createGoal = async (req, res, next) => {
  try {
    const { name, target_amount, current_amount = 0, deadline = null, color = '#10b981' } = req.body;

    if (!name || name.trim().length === 0) {
      return res.status(400).json({ error: 'Savings goal name is required.' });
    }
    if (isNaN(Number(target_amount)) || Number(target_amount) <= 0) {
      return res.status(400).json({ error: 'Target amount must be greater than 0.' });
    }
    if (isNaN(Number(current_amount)) || Number(current_amount) < 0) {
      return res.status(400).json({ error: 'Current saved amount cannot be negative.' });
    }

    const result = await db.query(
      `INSERT INTO savings_goals (name, target_amount, current_amount, deadline, color)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING id, name, target_amount::float AS target_amount, current_amount::float AS current_amount,
                 TO_CHAR(deadline, 'YYYY-MM-DD') AS deadline, color`,
      [
        name.trim(),
        Number(target_amount).toFixed(2),
        Number(current_amount).toFixed(2),
        deadline || null,
        color,
      ]
    );

    res.status(201).json(result.rows[0]);
  } catch (err) {
    next(err);
  }
};

// PATCH /api/goals/:id (Add deposit or update saved amount / target)
exports.updateGoal = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { name, target_amount, current_amount, add_amount, deadline, color } = req.body;

    const existing = await db.query('SELECT * FROM savings_goals WHERE id = $1', [id]);
    if (existing.rowCount === 0) {
      return res.status(404).json({ error: 'Savings goal not found.' });
    }

    const goal = existing.rows[0];
    let updatedCurrent = Number(goal.current_amount);

    if (add_amount !== undefined) {
      const delta = Number(add_amount);
      if (isNaN(delta)) {
        return res.status(400).json({ error: 'Deposit amount must be a valid number.' });
      }
      updatedCurrent = Math.max(0, updatedCurrent + delta);
    } else if (current_amount !== undefined) {
      if (isNaN(Number(current_amount)) || Number(current_amount) < 0) {
        return res.status(400).json({ error: 'Saved amount cannot be negative.' });
      }
      updatedCurrent = Number(current_amount);
    }

    const updatedName = name !== undefined ? name.trim() : goal.name;
    const updatedTarget =
      target_amount !== undefined ? Number(target_amount) : Number(goal.target_amount);

    if (!updatedName) {
      return res.status(400).json({ error: 'Goal name cannot be empty.' });
    }
    if (isNaN(updatedTarget) || updatedTarget <= 0) {
      return res.status(400).json({ error: 'Target amount must be greater than 0.' });
    }

    const result = await db.query(
      `UPDATE savings_goals
       SET name = $1,
           target_amount = $2,
           current_amount = $3,
           deadline = $4,
           color = $5,
           updated_at = CURRENT_TIMESTAMP
       WHERE id = $6
       RETURNING id, name, target_amount::float AS target_amount, current_amount::float AS current_amount,
                 TO_CHAR(deadline, 'YYYY-MM-DD') AS deadline, color`,
      [
        updatedName,
        updatedTarget.toFixed(2),
        updatedCurrent.toFixed(2),
        deadline !== undefined ? deadline || null : goal.deadline,
        color || goal.color,
        id,
      ]
    );

    res.json(result.rows[0]);
  } catch (err) {
    next(err);
  }
};

// DELETE /api/goals/:id
exports.deleteGoal = async (req, res, next) => {
  try {
    const { id } = req.params;
    const result = await db.query('DELETE FROM savings_goals WHERE id = $1 RETURNING id', [id]);
    if (result.rowCount === 0) {
      return res.status(404).json({ error: 'Savings goal not found.' });
    }
    res.json({ message: 'Savings goal deleted.', id: Number(id) });
  } catch (err) {
    next(err);
  }
};
