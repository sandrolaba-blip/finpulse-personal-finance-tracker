const express = require('express');
const router = express.Router();
const goalsController = require('../controllers/goalsController');

router.get('/', goalsController.getAllGoals);
router.post('/', goalsController.createGoal);
router.patch('/:id', goalsController.updateGoal);
router.delete('/:id', goalsController.deleteGoal);

module.exports = router;
