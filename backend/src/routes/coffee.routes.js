const express = require('express');
const router = express.Router();
const {
  getCoffees,
  getAllCoffeesAdmin,
  getCoffeeById,
  createCoffee,
  updateCoffee,
  deleteCoffee,
} = require('../controllers/coffee.controller');
const { protect } = require('../middleware/auth.middleware');
const { adminOnly } = require('../middleware/admin.middleware');

router.get('/', getCoffees);
router.get('/admin/all', protect, adminOnly, getAllCoffeesAdmin);
router.get('/:id', getCoffeeById);
router.post('/', protect, adminOnly, createCoffee);
router.patch('/:id', protect, adminOnly, updateCoffee);
router.delete('/:id', protect, adminOnly, deleteCoffee);

module.exports = router;
