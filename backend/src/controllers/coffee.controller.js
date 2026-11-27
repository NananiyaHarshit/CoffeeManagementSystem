const Coffee = require('../models/Coffee.model');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');

const getCoffees = asyncHandler(async (req, res) => {
  const { search, category, roastLevel, minPrice, maxPrice, sort, featured } = req.query;

  let query = { active: true };

  if (search) {
    query.$or = [
      { name: { $regex: search, $options: 'i' } },
      { description: { $regex: search, $options: 'i' } },
      { origin: { $regex: search, $options: 'i' } },
    ];
  }

  if (category && category !== 'All') {
    query.category = category;
  }

  if (roastLevel && roastLevel !== 'All') {
    query.roastLevel = roastLevel;
  }

  if (minPrice || maxPrice) {
    query.price = {};
    if (minPrice) query.price.$gte = Number(minPrice);
    if (maxPrice) query.price.$lte = Number(maxPrice);
  }

  if (featured === 'true') {
    query.featured = true;
  }

  let sortOption = {};
  if (sort === 'price-low') {
    sortOption.price = 1;
  } else if (sort === 'price-high') {
    sortOption.price = -1;
  } else if (sort === 'rating') {
    sortOption.rating = -1;
  } else if (sort === 'popular') {
    sortOption.reviewCount = -1;
  } else {
    sortOption.createdAt = -1;
  }

  const coffees = await Coffee.find(query).sort(sortOption);

  res.status(200).json({
    success: true,
    count: coffees.length,
    coffees,
  });
});

const getAllCoffeesAdmin = asyncHandler(async (req, res) => {
  const coffees = await Coffee.find({}).sort({ createdAt: -1 });

  res.status(200).json({
    success: true,
    count: coffees.length,
    coffees,
  });
});

const getCoffeeById = asyncHandler(async (req, res) => {
  const coffee = await Coffee.findById(req.params.id);

  if (!coffee) {
    throw new ApiError(404, 'Coffee product not found');
  }

  res.status(200).json({
    success: true,
    coffee,
  });
});

const createCoffee = asyncHandler(async (req, res) => {
  const coffee = await Coffee.create(req.body);

  res.status(201).json({
    success: true,
    message: 'Coffee created successfully',
    coffee,
  });
});

const updateCoffee = asyncHandler(async (req, res) => {
  const coffee = await Coffee.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });

  if (!coffee) throw new ApiError(404, 'Coffee product not found');

  res.status(200).json({
    success: true,
    message: 'Coffee updated successfully',
    coffee,
  });
});

const deleteCoffee = asyncHandler(async (req, res) => {
  const coffee = await Coffee.findByIdAndDelete(req.params.id);
  if (!coffee) throw new ApiError(404, 'Coffee product not found');

  res.status(200).json({
    success: true,
    message: 'Coffee deleted successfully',
  });
});

module.exports = {
  getCoffees,
  getAllCoffeesAdmin,
  getCoffeeById,
  createCoffee,
  updateCoffee,
  deleteCoffee,
};
