const db = require('../config/db');

exports.getAllCategories = async (req, res, next) => {
  try {
    const result = await db.query(
      'SELECT id, name, type, color, icon FROM categories ORDER BY id ASC'
    );
    res.json(result.rows);
  } catch (err) {
    next(err);
  }
};
