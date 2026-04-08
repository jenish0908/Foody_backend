const mongoose = require('mongoose');
const fs = require('fs');
const path = require('path');
const bcrypt = require('bcryptjs');
require('dotenv').config();

// Import models
const User = require('./models/User');
const Restaurant = require('./models/Restaurant');
const Dish = require('./models/Dish');

// MongoDB connection URI
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/foody';

// Path to seed data directory
const SEED_DIR = path.join(__dirname, 'db-seed');

// Read and parse JSON file
function readSeedFile(filename) {
  try {
    const filePath = path.join(SEED_DIR, filename);
    if (!fs.existsSync(filePath)) {
      console.warn(`⚠️  File not found: ${filename}`);
      return null;
    }
    const fileContent = fs.readFileSync(filePath, 'utf8');
    const rawData = JSON.parse(fileContent);
    
    // Process MongoDB export format
    const processedData = rawData.map(item => {
      const processed = {};
      
      // Handle _id field
      if (item._id && item._id.$oid) {
        processed._id = item._id.$oid;
      } else if (item._id) {
        processed._id = item._id;
      }
      
      // Handle all other fields
      for (const key in item) {
        if (key === '_id') continue;
        
        if (item[key] && typeof item[key] === 'object' && item[key].$oid) {
          // Handle ObjectId references (like restaurant in dishes)
          processed[key] = item[key].$oid;
        } else if (item[key] && typeof item[key] === 'object' && item[key].$date) {
          // Handle date fields
          processed[key] = new Date(item[key].$date);
        } else if (key === 'createdAt' || key === 'updatedAt') {
          // Handle date fields directly
          if (item[key] && item[key].$date) {
            processed[key] = new Date(item[key].$date);
          } else if (typeof item[key] === 'string') {
            processed[key] = new Date(item[key]);
          } else {
            processed[key] = item[key];
          }
        } else {
          processed[key] = item[key];
        }
      }
      
      return processed;
    });
    
    return processedData;
  } catch (error) {
    console.error(`❌ Error reading ${filename}:`, error.message);
    return null;
  }
}

// Seed Users
async function seedUsers() {
  console.log('\n📝 Seeding Users...');
  const usersData = readSeedFile('foody.users.json');
  
  if (!usersData || !Array.isArray(usersData)) {
    console.log('⚠️  No users data found or invalid format');
    return { created: 0, skipped: 0 };
  }

  let created = 0;
  let skipped = 0;

  for (const userData of usersData) {
    try {
      // Check if user already exists
      const existingUser = await User.findOne({ email: userData.email });
      
      if (existingUser) {
        console.log(`  ⏭️  User already exists: ${userData.email}`);
        skipped++;
        continue;
      }

      // Remove MongoDB-specific fields and handle password
      const { _id, __v, createdAt, updatedAt, ...userFields } = userData;
      
      // Check if password is already hashed (bcrypt hashes start with $2a$, $2b$, or $2y$)
      let password = userFields.password;
      const isPasswordHashed = password && (password.startsWith('$2a$') || password.startsWith('$2b$') || password.startsWith('$2y$'));
      
      // Handle username vs name field
      const name = userFields.name || userFields.username || 'User';

      // If password is already hashed, use direct MongoDB collection operation to bypass Mongoose hooks
      // This prevents the pre-save hook from re-hashing the password
      if (isPasswordHashed) {
        // Use collection.insertOne to bypass all Mongoose hooks including pre-save
        await User.collection.insertOne({
          name,
          email: userFields.email.toLowerCase().trim(),
          password, // Already hashed - use as-is
          role: userFields.role || 'user',
          address: userFields.address || '',
          phone: userFields.phone || '',
          createdAt: createdAt ? new Date(createdAt) : new Date(),
          updatedAt: updatedAt ? new Date(updatedAt) : new Date()
        });
      } else {
        // For plain text passwords, use normal Mongoose save (will be hashed by pre-save hook)
        if (!password) {
          password = 'password123'; // Default password if not provided
        }
        const user = new User({
          name,
          email: userFields.email,
          password, // Will be hashed by pre-save hook
          role: userFields.role || 'user',
          address: userFields.address || '',
          phone: userFields.phone || ''
        });
        await user.save();
      }
      console.log(`  ✅ Created user: ${name} (${userFields.email})`);
      created++;
    } catch (error) {
      console.error(`  ❌ Error creating user ${userData.email}:`, error.message);
    }
  }

  return { created, skipped };
}

// Seed Restaurants
async function seedRestaurants() {
  console.log('\n🍽️  Seeding Restaurants...');
  const restaurantsData = readSeedFile('foody.restaurants.json');
  
  if (!restaurantsData || !Array.isArray(restaurantsData)) {
    console.log('⚠️  No restaurants data found or invalid format');
    return { created: 0, skipped: 0, restaurantMap: {} };
  }

  let created = 0;
  let skipped = 0;
  const restaurantMap = {}; // Map old IDs to new IDs

  for (const restaurantData of restaurantsData) {
    try {
      // Check if restaurant already exists by name
      const existingRestaurant = await Restaurant.findOne({ name: restaurantData.name });
      
      if (existingRestaurant) {
        console.log(`  ⏭️  Restaurant already exists: ${restaurantData.name}`);
        restaurantMap[restaurantData._id] = existingRestaurant._id.toString();
        skipped++;
        continue;
      }

      // Remove MongoDB-specific fields
      const { _id, __v, createdAt, updatedAt, email, openTime, closeTime, ...restaurantFields } = restaurantData;

      const restaurant = new Restaurant({
        name: restaurantFields.name,
        description: restaurantFields.description || '',
        image: restaurantFields.image || '',
        cuisine: restaurantFields.cuisine || '',
        address: restaurantFields.address || '',
        phone: restaurantFields.phone || '',
        rating: restaurantFields.rating || 0,
        deliveryTime: restaurantFields.deliveryTime || 30,
        isActive: restaurantFields.isActive !== undefined ? restaurantFields.isActive : true
      });

      const savedRestaurant = await restaurant.save();
      restaurantMap[_id] = savedRestaurant._id.toString();
      console.log(`  ✅ Created restaurant: ${restaurantFields.name}`);
      created++;
    } catch (error) {
      console.error(`  ❌ Error creating restaurant ${restaurantData.name}:`, error.message);
    }
  }

  return { created, skipped, restaurantMap };
}

// Seed Dishes
async function seedDishes(restaurantMap) {
  console.log('\n🍲 Seeding Dishes...');
  const dishesData = readSeedFile('foody.dishes.json');
  
  if (!dishesData || !Array.isArray(dishesData)) {
    console.log('⚠️  No dishes data found or invalid format');
    return { created: 0, skipped: 0 };
  }

  let created = 0;
  let skipped = 0;

  for (const dishData of dishesData) {
    try {
      // Map old restaurant ID to new restaurant ID
      let restaurantId = dishData.restaurant;
      if (typeof restaurantId === 'object' && restaurantId._id) {
        restaurantId = restaurantId._id;
      }
      
      const newRestaurantId = restaurantMap[restaurantId];
      
      if (!newRestaurantId) {
        console.log(`  ⚠️  Skipping dish ${dishData.name}: Restaurant ID not found`);
        skipped++;
        continue;
      }

      // Check if dish already exists
      const existingDish = await Dish.findOne({ 
        name: dishData.name, 
        restaurant: newRestaurantId 
      });
      
      if (existingDish) {
        console.log(`  ⏭️  Dish already exists: ${dishData.name}`);
        skipped++;
        continue;
      }

      // Remove MongoDB-specific fields
      const { _id, __v, createdAt, updatedAt, isVegetarian, preparationTime, ingredients, ...dishFields } = dishData;

      const dish = new Dish({
        name: dishFields.name,
        description: dishFields.description || '',
        price: dishFields.price || 0,
        image: dishFields.image || '',
        category: dishFields.category || '',
        restaurant: newRestaurantId,
        isAvailable: dishFields.isAvailable !== undefined ? dishFields.isAvailable : true
      });

      await dish.save();
      console.log(`  ✅ Created dish: ${dishFields.name}`);
      created++;
    } catch (error) {
      console.error(`  ❌ Error creating dish ${dishData.name}:`, error.message);
    }
  }

  return { created, skipped };
}

// Main seeding function
async function seedAll() {
  try {
    console.log('🌱 Starting database seeding...');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');

    // Connect to MongoDB
    await mongoose.connect(MONGODB_URI);
    console.log('✅ MongoDB connected');

    // Check if seed directory exists
    if (!fs.existsSync(SEED_DIR)) {
      console.error(`❌ Seed directory not found: ${SEED_DIR}`);
      process.exit(1);
    }

    // Seed data in order: Users -> Restaurants -> Dishes
    const usersResult = await seedUsers();
    const restaurantsResult = await seedRestaurants();
    const dishesResult = await seedDishes(restaurantsResult.restaurantMap);

    // Summary
    console.log('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('📊 Seeding Summary:');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log(`👥 Users:     ${usersResult.created} created, ${usersResult.skipped} skipped`);
    console.log(`🍽️  Restaurants: ${restaurantsResult.created} created, ${restaurantsResult.skipped} skipped`);
    console.log(`🍲 Dishes:    ${dishesResult.created} created, ${dishesResult.skipped} skipped`);
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('✅ Seeding completed successfully!');
    
    process.exit(0);
  } catch (error) {
    console.error('\n❌ Error during seeding:', error);
    process.exit(1);
  }
}

// Run seeding
seedAll();
