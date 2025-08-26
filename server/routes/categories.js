const express = require('express');
const { body, validationResult } = require('express-validator');
const auth = require('../middleware/auth');
const Category = require('../models/Category');

const router = express.Router();

// @route   GET /api/categories
// @desc    Get user categories
// @access  Private
router.get('/', auth, async (req, res) => {
  try {
    const categories = await Category.find({ user: req.user.id, isActive: true })
      .sort('name');

    res.json({ categories });

  } catch (error) {
    console.error('Get categories error:', error);
    res.status(500).json({ error: 'Server error while fetching categories' });
  }
});

// @route   GET /api/categories/tree
// @desc    Get category tree structure
// @access  Private
router.get('/tree', auth, async (req, res) => {
  try {
    const categories = await Category.getTree(req.user.id);
    res.json({ categories });

  } catch (error) {
    console.error('Get category tree error:', error);
    res.status(500).json({ error: 'Server error while fetching category tree' });
  }
});

// @route   POST /api/categories
// @desc    Create new category
// @access  Private
router.post('/', [
  auth,
  [
    body('name')
      .trim()
      .isLength({ min: 1, max: 50 })
      .withMessage('Category name must be between 1 and 50 characters'),
    body('color')
      .optional()
      .matches(/^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/)
      .withMessage('Color must be a valid hex color code')
  ]
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { name, description, icon, color, parent, budget } = req.body;

    // Check if category name already exists for this user
    const existingCategory = await Category.findOne({
      user: req.user.id,
      name: { $regex: new RegExp(`^${name}$`, 'i') }
    });

    if (existingCategory) {
      return res.status(400).json({ error: 'Category with this name already exists' });
    }

    const category = new Category({
      user: req.user.id,
      name,
      description,
      icon: icon || 'tag',
      color: color || '#3B82F6',
      parent: parent || null,
      budget
    });

    await category.save();

    res.status(201).json({
      message: 'Category created successfully',
      category
    });

  } catch (error) {
    console.error('Create category error:', error);
    res.status(500).json({ error: 'Server error while creating category' });
  }
});

// @route   PUT /api/categories/:id
// @desc    Update category
// @access  Private
router.put('/:id', [
  auth,
  [
    body('name')
      .optional()
      .trim()
      .isLength({ min: 1, max: 50 })
      .withMessage('Category name must be between 1 and 50 characters'),
    body('color')
      .optional()
      .matches(/^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/)
      .withMessage('Color must be a valid hex color code')
  ]
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const category = await Category.findOne({
      _id: req.params.id,
      user: req.user.id
    });

    if (!category) {
      return res.status(404).json({ error: 'Category not found' });
    }

    const { name, description, icon, color, parent, budget } = req.body;

    // Check if new name conflicts with existing category
    if (name && name !== category.name) {
      const existingCategory = await Category.findOne({
        user: req.user.id,
        name: { $regex: new RegExp(`^${name}$`, 'i') },
        _id: { $ne: req.params.id }
      });

      if (existingCategory) {
        return res.status(400).json({ error: 'Category with this name already exists' });
      }
    }

    if (name) category.name = name;
    if (description !== undefined) category.description = description;
    if (icon) category.icon = icon;
    if (color) category.color = color;
    if (parent !== undefined) category.parent = parent;
    if (budget !== undefined) category.budget = budget;

    await category.save();

    res.json({
      message: 'Category updated successfully',
      category
    });

  } catch (error) {
    console.error('Update category error:', error);
    res.status(500).json({ error: 'Server error while updating category' });
  }
});

// @route   DELETE /api/categories/:id
// @desc    Delete category
// @access  Private
router.delete('/:id', auth, async (req, res) => {
  try {
    const category = await Category.findOne({
      _id: req.params.id,
      user: req.user.id
    });

    if (!category) {
      return res.status(404).json({ error: 'Category not found' });
    }

    // Check if category can be deleted
    const deleteCheck = await category.canDelete();
    if (!deleteCheck.canDelete) {
      return res.status(400).json({ 
        error: deleteCheck.reason || 'Cannot delete category. It has expenses or child categories.',
        details: {
          expenseCount: deleteCheck.expenseCount,
          childCount: deleteCheck.childCount
        }
      });
    }

    await category.deleteOne();

    res.json({ message: 'Category deleted successfully' });

  } catch (error) {
    console.error('Delete category error:', error);
    res.status(500).json({ error: 'Server error while deleting category' });
  }
});

module.exports = router;
