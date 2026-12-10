const db = require('../config/db');

// Helper: Validate transaction input
function validateTransaction(body) {
  const { title, amount, type, category_id, transaction_date } = body;

  if (!title || typeof title !== 'string' || title.trim().length === 0) {
    return 'Transaction name is required.';
  }
  if (title.trim().length > 120) {
    return 'Transaction name must be 120 characters or fewer.';
  }
  const numAmount = Number(amount);
  if (isNaN(numAmount) || numAmount <= 0) {
    return 'Amount must be a positive number greater than 0.';
  }
  if (!['income', 'expense'].includes(type)) {
    return 'Transaction type must be either "income" or "expense".';
  }
  if (!category_id || isNaN(Number(category_id))) {
    return 'A valid category is required.';
  }
  if (!transaction_date || isNaN(Date.parse(transaction_date))) {
    return 'A valid transaction date is required.';
  }
  return null;
}

// GET /api/transactions (with optional query filters & sorting)
exports.getTransactions = async (req, res, next) => {
  try {
    const {
      search,
      type,
      category_id,
      start_date,
      end_date,
      sort_by = 'transaction_date',
      order = 'DESC',
    } = req.query;

    const conditions = [];
    const params = [];

    if (search && search.trim() !== '') {
      params.push(`%${search.trim()}%`);
      conditions.push(`(t.title ILIKE $${params.length} OR t.description ILIKE $${params.length})`);
    }

    if (type && ['income', 'expense'].includes(type)) {
      params.push(type);
      conditions.push(`t.type = $${params.length}`);
    }

    if (category_id && !isNaN(Number(category_id))) {
      params.push(Number(category_id));
      conditions.push(`t.category_id = $${params.length}`);
    }

    if (start_date) {
      params.push(start_date);
      conditions.push(`t.transaction_date >= $${params.length}`);
    }

    if (end_date) {
      params.push(end_date);
      conditions.push(`t.transaction_date <= $${params.length}`);
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

    // Whitelist sort columns to prevent SQL injection
    const validSortColumns = {
      transaction_date: 't.transaction_date',
      amount: 't.amount',
      title: 't.title',
    };
    const sortColumn = validSortColumns[sort_by] || 't.transaction_date';
    const sortOrder = order.toUpperCase() === 'ASC' ? 'ASC' : 'DESC';

    const sql = `
      SELECT 
        t.id,
        t.title,
        t.amount::float AS amount,
        t.type,
        t.category_id,
        c.name AS category_name,
        c.color AS category_color,
        TO_CHAR(t.transaction_date, 'YYYY-MM-DD') AS transaction_date,
        t.description,
        t.created_at
      FROM transactions t
      JOIN categories c ON t.category_id = c.id
      ${whereClause}
      ORDER BY ${sortColumn} ${sortOrder}, t.id DESC
    `;

    const result = await db.query(sql, params);
    res.json(result.rows);
  } catch (err) {
    next(err);
  }
};

// POST /api/transactions
exports.createTransaction = async (req, res, next) => {
  try {
    const validationError = validateTransaction(req.body);
    if (validationError) {
      return res.status(400).json({ error: validationError });
    }

    const { title, amount, type, category_id, transaction_date, description = '' } = req.body;

    const insertSql = `
      INSERT INTO transactions (title, amount, type, category_id, transaction_date, description)
      VALUES ($1, $2, $3, $4, $5, $6)
      RETURNING id
    `;
    const inserted = await db.query(insertSql, [
      title.trim(),
      Number(amount).toFixed(2),
      type,
      Number(category_id),
      transaction_date,
      description.trim(),
    ]);

    const fullRow = await db.query(
      `SELECT t.id, t.title, t.amount::float AS amount, t.type, t.category_id,
              c.name AS category_name, c.color AS category_color,
              TO_CHAR(t.transaction_date, 'YYYY-MM-DD') AS transaction_date, t.description
       FROM transactions t
       JOIN categories c ON t.category_id = c.id
       WHERE t.id = $1`,
      [inserted.rows[0].id]
    );

    res.status(201).json(fullRow.rows[0]);
  } catch (err) {
    next(err);
  }
};

// PUT /api/transactions/:id
exports.updateTransaction = async (req, res, next) => {
  try {
    const { id } = req.params;
    const validationError = validateTransaction(req.body);
    if (validationError) {
      return res.status(400).json({ error: validationError });
    }

    const { title, amount, type, category_id, transaction_date, description = '' } = req.body;

    const updateSql = `
      UPDATE transactions
      SET title = $1,
          amount = $2,
          type = $3,
          category_id = $4,
          transaction_date = $5,
          description = $6,
          updated_at = CURRENT_TIMESTAMP
      WHERE id = $7
      RETURNING id
    `;
    const updated = await db.query(updateSql, [
      title.trim(),
      Number(amount).toFixed(2),
      type,
      Number(category_id),
      transaction_date,
      description.trim(),
      id,
    ]);

    if (updated.rowCount === 0) {
      return res.status(404).json({ error: 'Transaction not found.' });
    }

    const fullRow = await db.query(
      `SELECT t.id, t.title, t.amount::float AS amount, t.type, t.category_id,
              c.name AS category_name, c.color AS category_color,
              TO_CHAR(t.transaction_date, 'YYYY-MM-DD') AS transaction_date, t.description
       FROM transactions t
       JOIN categories c ON t.category_id = c.id
       WHERE t.id = $1`,
      [id]
    );

    res.json(fullRow.rows[0]);
  } catch (err) {
    next(err);
  }
};

// DELETE /api/transactions/:id
exports.deleteTransaction = async (req, res, next) => {
  try {
    const { id } = req.params;
    const result = await db.query('DELETE FROM transactions WHERE id = $1 RETURNING id', [id]);

    if (result.rowCount === 0) {
      return res.status(404).json({ error: 'Transaction not found.' });
    }

    res.json({ message: 'Transaction deleted successfully.', id: Number(id) });
  } catch (err) {
    next(err);
  }
};

// GET /api/transactions/analytics
exports.getAnalytics = async (req, res, next) => {
  try {
    const summaryQuery = db.query(`
      SELECT
        COALESCE(SUM(CASE WHEN type = 'income' THEN amount ELSE 0 END), 0)::float AS total_income,
        COALESCE(SUM(CASE WHEN type = 'expense' THEN amount ELSE 0 END), 0)::float AS total_expenses
      FROM transactions
    `);

    const savingsQuery = db.query(`
      SELECT COALESCE(SUM(current_amount), 0)::float AS total_savings
      FROM savings_goals
    `);

    const monthlyQuery = db.query(`
      SELECT
        TO_CHAR(DATE_TRUNC('month', transaction_date), 'YYYY-MM') AS month_key,
        TO_CHAR(DATE_TRUNC('month', transaction_date), 'Mon YYYY') AS month_label,
        COALESCE(SUM(CASE WHEN type = 'income' THEN amount ELSE 0 END), 0)::float AS income,
        COALESCE(SUM(CASE WHEN type = 'expense' THEN amount ELSE 0 END), 0)::float AS expenses
      FROM transactions
      GROUP BY DATE_TRUNC('month', transaction_date)
      ORDER BY DATE_TRUNC('month', transaction_date) ASC
      LIMIT 12
    `);

    const categoryQuery = db.query(`
      SELECT
        c.name AS category,
        c.color,
        COALESCE(SUM(t.amount), 0)::float AS total
      FROM transactions t
      JOIN categories c ON t.category_id = c.id
      WHERE t.type = 'expense'
      GROUP BY c.id, c.name, c.color
      ORDER BY total DESC
    `);

    const balanceTimelineQuery = db.query(`
      WITH daily_net AS (
        SELECT
          transaction_date,
          SUM(CASE WHEN type = 'income' THEN amount ELSE -amount END) AS net_change
        FROM transactions
        GROUP BY transaction_date
      )
      SELECT
        TO_CHAR(transaction_date, 'Mon DD') AS date_label,
        SUM(net_change) OVER (ORDER BY transaction_date ASC)::float AS cumulative_balance
      FROM daily_net
      ORDER BY transaction_date ASC
    `);

    const [summaryRes, savingsRes, monthlyRes, categoryRes, timelineRes] = await Promise.all([
      summaryQuery,
      savingsQuery,
      monthlyQuery,
      categoryQuery,
      balanceTimelineQuery,
    ]);

    const totalIncome = summaryRes.rows[0].total_income;
    const totalExpenses = summaryRes.rows[0].total_expenses;
    const totalBalance = Number((totalIncome - totalExpenses).toFixed(2));
    const totalSavings = savingsRes.rows[0].total_savings;

    res.json({
      summary: {
        totalBalance,
        totalIncome,
        totalExpenses,
        totalSavings,
      },
      monthly: monthlyRes.rows,
      byCategory: categoryRes.rows,
      balanceTimeline: timelineRes.rows,
    });
  } catch (err) {
    next(err);
  }
};
