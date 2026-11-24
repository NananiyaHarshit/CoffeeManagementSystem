const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../.env') });
const mongoose = require('mongoose');
const Coffee = require('./models/Coffee.model');

const sampleCoffees = [
  {
    name: 'Artisanal House Espresso',
    description: 'A rich, full-bodied espresso featuring velvety notes of dark Belgian chocolate, toasted hazelnut, and a sweet caramel finish. Expertly roasted in small batches.',
    shortDescription: 'Rich dark chocolate & toasted hazelnut espresso blend.',
    price: 249,
    category: 'Espresso',
    roastLevel: 'Dark Roast',
    origin: 'Ethiopia Yirgacheffe & Colombia Huila',
    flavorNotes: ['Dark Chocolate', 'Toasted Hazelnut', 'Caramel'],
    sizes: ['Small (250ml)', 'Medium (350ml)', 'Large (450ml)'],
    images: [
      'https://images.unsplash.com/photo-1510591509098-f4fdc6d0ff04?auto=format&fit=crop&q=80&w=800',
      'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&q=80&w=800'
    ],
    stock: 60,
    rating: 0,
    reviewCount: 0,
    featured: true,
    active: true,
  },
  {
    name: 'Caramel Macchiato Velvet',
    description: 'Freshly steamed whole milk with vanilla syrup, marked with espresso and drizzled with buttery homemade caramel sauce.',
    shortDescription: 'Steamed milk, rich espresso & buttery caramel drizzle.',
    price: 299,
    category: 'Latte',
    roastLevel: 'Medium Roast',
    origin: 'Guatemala Antigua Blend',
    flavorNotes: ['Butter Caramel', 'Vanilla Pod', 'Creamy Milk'],
    sizes: ['Small (250ml)', 'Medium (350ml)', 'Large (450ml)'],
    images: [
      'https://images.unsplash.com/photo-1485808191679-5f86510681a2?auto=format&fit=crop&q=80&w=800'
    ],
    stock: 45,
    rating: 0,
    reviewCount: 0,
    featured: true,
    active: true,
  },
  {
    name: 'Classic Creamy Cappuccino',
    description: 'Equal parts dark roast espresso, velvety steamed milk, and thick silky microfoam sprinkled with Dutch cocoa powder.',
    shortDescription: 'Traditional Italian style cappuccino with dense microfoam.',
    price: 269,
    category: 'Cappuccino',
    roastLevel: 'Dark Roast',
    origin: 'Brazil Sul de Minas',
    flavorNotes: ['Cocoa Dust', 'Warm Spice', 'Cream'],
    sizes: ['Small (250ml)', 'Medium (350ml)', 'Large (450ml)'],
    images: [
      'https://images.unsplash.com/photo-1534778101976-62847782c213?auto=format&fit=crop&q=80&w=800'
    ],
    stock: 80,
    rating: 0,
    reviewCount: 0,
    featured: true,
    active: true,
  },
  {
    name: 'Nitro Vanilla Cold Brew',
    description: 'Slow-steeped for 20 hours in cold filtered water, infused with nitrogen for a cascading smooth draft texture and vanilla sweet cream.',
    shortDescription: 'Cascading nitro cold brew topped with Madagascar vanilla cream.',
    price: 329,
    category: 'Cold Brew',
    roastLevel: 'Medium Roast',
    origin: 'Single Origin Colombia Narino',
    flavorNotes: ['Vanilla Bean', 'Brown Sugar', 'Crisp Citrus'],
    sizes: ['Medium (350ml)', 'Large (450ml)'],
    images: [
      'https://images.unsplash.com/photo-1517701550927-30cf4ba1dba5?auto=format&fit=crop&q=80&w=800'
    ],
    stock: 30,
    rating: 0,
    reviewCount: 0,
    featured: true,
    active: true,
  },
  {
    name: 'Dark Mocha Supreme',
    description: 'Rich bittersweet Valrhona cocoa blended with a double shot of dark espresso and creamy warm milk, topped with whip.',
    shortDescription: 'Bittersweet dark chocolate meets signature espresso.',
    price: 319,
    category: 'Mocha',
    roastLevel: 'Dark Roast',
    origin: 'Sumatra Mandheling',
    flavorNotes: ['Bittersweet Cocoa', 'Fudge', 'Espresso Cream'],
    sizes: ['Small (250ml)', 'Medium (350ml)', 'Large (450ml)'],
    images: [
      'https://images.unsplash.com/photo-1578314675249-a6910f80cc4e?auto=format&fit=crop&q=80&w=800'
    ],
    stock: 40,
    rating: 0,
    reviewCount: 0,
    featured: false,
    active: true,
  },
  {
    name: 'Bold Americano Reserve',
    description: 'Double shot of single origin espresso diluted with hot crystal spring water, preserving a delicate layer of golden crema.',
    shortDescription: 'Clean, robust espresso diluted with pure hot spring water.',
    price: 219,
    category: 'Americano',
    roastLevel: 'Medium Roast',
    origin: 'Kenya AA Karogoto',
    flavorNotes: ['Black Cherry', 'Molasses', 'Bright Acidity'],
    sizes: ['Small (250ml)', 'Medium (350ml)', 'Large (450ml)'],
    images: [
      'https://images.unsplash.com/photo-1551033406-611cf9a28f67?auto=format&fit=crop&q=80&w=800'
    ],
    stock: 100,
    rating: 0,
    reviewCount: 0,
    featured: false,
    active: true,
  },
  {
    name: 'Matcha Green Tea Latte',
    description: 'Ceremonial grade Uji Japanese matcha whisked with steamed oat milk and a touch of organic agave nectar.',
    shortDescription: 'Ceremonial Uji matcha whisked with velvety oat milk.',
    price: 289,
    category: 'Tea',
    roastLevel: 'N/A',
    origin: 'Uji, Kyoto, Japan',
    flavorNotes: ['Umami Matcha', 'Sweet Grass', 'Oat Milk'],
    sizes: ['Small (250ml)', 'Medium (350ml)', 'Large (450ml)'],
    images: [
      'https://images.unsplash.com/photo-1536256263959-770b48d82b0a?auto=format&fit=crop&q=80&w=800'
    ],
    stock: 50,
    rating: 0,
    reviewCount: 0,
    featured: false,
    active: true,
  },
  {
    name: 'Flaky Almond Butter Croissant',
    description: 'Golden, multi-layered French butter croissant filled with rich almond frangipane cream and baked with toasted sliced almonds.',
    shortDescription: 'French butter pastry stuffed with almond cream.',
    price: 189,
    category: 'Pastries',
    roastLevel: 'N/A',
    origin: 'Parisian Recipe',
    flavorNotes: ['French Butter', 'Toasted Almond', 'Vanilla'],
    sizes: ['Standard Piece'],
    images: [
      'https://images.unsplash.com/photo-1555507036-ab1f4038808a?auto=format&fit=crop&q=80&w=800'
    ],
    stock: 25,
    rating: 0,
    reviewCount: 0,
    featured: true,
    active: true,
  },
  {
    name: 'Avocado Toast & Poached Egg',
    description: 'Artisanal sourdough topped with smashed Hass avocado, sea salt, red chili flakes, microgreens, and two poached free-range eggs.',
    shortDescription: 'Crispy sourdough, fresh Hass avocado & poached eggs.',
    price: 349,
    category: 'Breakfast',
    roastLevel: 'N/A',
    origin: 'Fresh Farm Produce',
    flavorNotes: ['Fresh Avocado', 'Chili Flakes', 'Toasted Sourdough'],
    sizes: ['Plate'],
    images: [
      'https://images.unsplash.com/photo-1525351484163-7529414344d8?auto=format&fit=crop&q=80&w=800'
    ],
    stock: 20,
    rating: 0,
    reviewCount: 0,
    featured: false,
    active: true,
  },
  {
    name: 'Espresso Tiramisu Slice',
    description: 'Traditional Italian dessert made with ladyfingers soaked in Brew Haven espresso, layered with whipped mascarpone and cocoa.',
    shortDescription: 'Espresso soaked ladyfingers & mascarpone mousse.',
    price: 279,
    category: 'Desserts',
    roastLevel: 'N/A',
    origin: 'Venice Tradition',
    flavorNotes: ['Mascarpone Cheese', 'Espresso Soak', 'Dutch Cocoa'],
    sizes: ['Slice'],
    images: [
      'https://images.unsplash.com/photo-1571877227200-a0d98ea607e9?auto=format&fit=crop&q=80&w=800'
    ],
    stock: 18,
    rating: 0,
    reviewCount: 0,
    featured: true,
    active: true,
  }
];

const seedDB = async () => {
  try {
    const mongoURI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/brewhaven';
    await mongoose.connect(mongoURI);
    console.log('Connected to MongoDB for seeding...');

    await Coffee.deleteMany({});
    console.log('Cleared existing coffee catalog...');

    const inserted = await Coffee.insertMany(sampleCoffees);
    console.log(`Successfully seeded ${inserted.length} coffee products into Brew Haven database!`);

    process.exit(0);
  } catch (error) {
    console.error('Seeding failed:', error);
    process.exit(1);
  }
};

seedDB();
