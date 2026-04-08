const express = require('express');
const router = express.Router();
const mongoose = require('mongoose');
const { authenticate } = require('../middleware/auth');
const Restaurant = require('../models/Restaurant');
const Dish = require('../models/Dish');
const Cart = require('../models/Cart');
const Order = require('../models/Order');

// Apply authentication to all routes
router.use(authenticate);

// ========== RESTAURANT & DISH ROUTES (Browsing) ==========

// Get all active restaurants
router.get('/restaurants', async (req, res) => {
  try {
    const restaurants = await Restaurant.find({ isActive: true }).sort({ createdAt: -1 });
    res.json(restaurants);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get single restaurant
router.get('/restaurants/:id', async (req, res) => {
  try {
    const restaurant = await Restaurant.findById(req.params.id);
    if (!restaurant || !restaurant.isActive) {
      return res.status(404).json({ message: 'Restaurant not found' });
    }
    res.json(restaurant);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get dishes by restaurant
router.get('/restaurants/:id/dishes', async (req, res) => {
  try {
    const restaurantId = req.params.id;
    
    // Validate restaurant ID format
    if (!restaurantId || !mongoose.Types.ObjectId.isValid(restaurantId)) {
      return res.status(400).json({ message: 'Invalid restaurant ID' });
    }

    // Check if restaurant exists
    const restaurant = await Restaurant.findById(restaurantId);
    if (!restaurant) {
      return res.status(404).json({ message: 'Restaurant not found' });
    }

    // Get all dishes for this restaurant (including unavailable ones for display)
    // Frontend will handle filtering if needed
    const dishes = await Dish.find({ 
      restaurant: restaurantId
    }).populate('restaurant', 'name image');
    
    console.log(`Found ${dishes.length} dishes for restaurant ${restaurantId}`);
    res.json(dishes);
  } catch (error) {
    console.error('Error fetching dishes:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get all available dishes
router.get('/dishes', async (req, res) => {
  try {
    const dishes = await Dish.find({ isAvailable: true })
      .populate('restaurant', 'name image')
      .sort({ createdAt: -1 });
    res.json(dishes);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// ========== CART ROUTES ==========

// Get user's cart
router.get('/cart', async (req, res) => {
  try {
    let cart = await Cart.findOne({ user: req.user._id }).populate('items.dish');
    if (!cart) {
      cart = new Cart({ user: req.user._id, items: [] });
      await cart.save();
    }
    res.json(cart);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Add item to cart
router.post('/cart/add', async (req, res) => {
  try {
    const { dishId, quantity } = req.body;

    if (!dishId) {
      return res.status(400).json({ message: 'Dish ID is required' });
    }

    const dish = await Dish.findById(dishId);
    if (!dish || !dish.isAvailable) {
      return res.status(404).json({ message: 'Dish not found or not available' });
    }

    let cart = await Cart.findOne({ user: req.user._id });

    if (!cart) {
      cart = new Cart({ user: req.user._id, items: [] });
    }

    // Check if item already exists in cart
    const itemIndex = cart.items.findIndex(
      item => item.dish.toString() === dishId
    );

    if (itemIndex > -1) {
      // Update quantity
      cart.items[itemIndex].quantity += quantity || 1;
    } else {
      // Add new item
      cart.items.push({ dish: dishId, quantity: quantity || 1 });
    }

    await cart.save();
    await cart.populate('items.dish');
    res.json(cart);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Update cart item quantity
router.put('/cart/update/:itemId', async (req, res) => {
  try {
    const { quantity } = req.body;
    const cart = await Cart.findOne({ user: req.user._id });

    if (!cart) {
      return res.status(404).json({ message: 'Cart not found' });
    }

    const itemIndex = cart.items.findIndex(
      item => item._id.toString() === req.params.itemId
    );

    if (itemIndex === -1) {
      return res.status(404).json({ message: 'Item not found in cart' });
    }

    if (quantity <= 0) {
      cart.items.splice(itemIndex, 1);
    } else {
      cart.items[itemIndex].quantity = quantity;
    }

    await cart.save();
    await cart.populate('items.dish');
    res.json(cart);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Remove item from cart
router.delete('/cart/remove/:itemId', async (req, res) => {
  try {
    const cart = await Cart.findOne({ user: req.user._id });

    if (!cart) {
      return res.status(404).json({ message: 'Cart not found' });
    }

    cart.items = cart.items.filter(
      item => item._id.toString() !== req.params.itemId
    );

    await cart.save();
    await cart.populate('items.dish');
    res.json(cart);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Clear cart
router.delete('/cart/clear', async (req, res) => {
  try {
    const cart = await Cart.findOne({ user: req.user._id });
    if (cart) {
      cart.items = [];
      await cart.save();
    }
    res.json({ message: 'Cart cleared successfully' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// ========== ORDER ROUTES ==========

// Get user's orders
router.get('/orders', async (req, res) => {
  try {
    const orders = await Order.find({ user: req.user._id })
      .populate('restaurant', 'name image')
      .populate('items.dish', 'name price image')
      .populate('deliveryBoy', 'name phone')
      .sort({ createdAt: -1 });
    res.json(orders);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get single order
router.get('/orders/:id', async (req, res) => {
  try {
    const order = await Order.findOne({
      _id: req.params.id,
      user: req.user._id
    })
      .populate('restaurant', 'name address phone')
      .populate('items.dish', 'name price image');

    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }
    res.json(order);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Create order from cart
router.post('/orders', async (req, res) => {
  try {
    const { deliveryAddress, orderNote, contactPhone } = req.body;

    if (!deliveryAddress || !deliveryAddress.trim()) {
      return res.status(400).json({ message: 'Delivery address is required' });
    }

    const cart = await Cart.findOne({ user: req.user._id }).populate({
      path: 'items.dish',
      populate: {
        path: 'restaurant',
        select: '_id name'
      }
    });

    if (!cart || !cart.items || cart.items.length === 0) {
      return res.status(400).json({ message: 'Cart is empty' });
    }

    console.log('Cart items count:', cart.items.length);
    console.log('First item dish:', cart.items[0]?.dish ? {
      id: cart.items[0].dish._id,
      name: cart.items[0].dish.name,
      restaurant: cart.items[0].dish.restaurant
    } : 'No dish');

    // Validate cart items
    for (const item of cart.items) {
      if (!item.dish) {
        return res.status(400).json({ 
          message: 'Invalid cart item: dish not found' 
        });
      }
      
      if (!item.dish.isAvailable) {
        return res.status(400).json({ 
          message: `${item.dish.name} is not available` 
        });
      }

      if (!item.dish.restaurant) {
        return res.status(400).json({ 
          message: `${item.dish.name} has no associated restaurant` 
        });
      }
    }

    // Get restaurant from first dish (all dishes should be from same restaurant)
    let restaurantId = cart.items[0].dish.restaurant;
    
    // Handle both populated and non-populated restaurant field
    if (restaurantId && typeof restaurantId === 'object' && restaurantId._id) {
      restaurantId = restaurantId._id;
    }
    
    // If restaurant is not populated, fetch it from the dish document
    if (!restaurantId) {
      const dishDoc = await Dish.findById(cart.items[0].dish._id).select('restaurant');
      if (dishDoc && dishDoc.restaurant) {
        restaurantId = dishDoc.restaurant;
      }
    }
    
    // Convert to ObjectId if it's a string
    if (typeof restaurantId === 'string') {
      restaurantId = new mongoose.Types.ObjectId(restaurantId);
    }
    
    if (!restaurantId) {
      console.error('Restaurant ID is missing from dish:', {
        dishId: cart.items[0].dish._id,
        dishName: cart.items[0].dish.name,
        restaurant: cart.items[0].dish.restaurant
      });
      return res.status(400).json({ 
        message: 'Unable to determine restaurant for order. Please contact support.' 
      });
    }

    // Verify restaurant exists
    const restaurant = await Restaurant.findById(restaurantId);
    if (!restaurant) {
      console.error('Restaurant not found:', restaurantId);
      return res.status(400).json({ 
        message: 'Restaurant not found' 
      });
    }

    // Verify all dishes are from the same restaurant
    const allSameRestaurant = cart.items.every(item => {
      let itemRestaurantId = item.dish.restaurant;
      if (itemRestaurantId && typeof itemRestaurantId === 'object' && itemRestaurantId._id) {
        itemRestaurantId = itemRestaurantId._id;
      }
      if (typeof itemRestaurantId === 'string') {
        itemRestaurantId = new mongoose.Types.ObjectId(itemRestaurantId);
      }
      return itemRestaurantId && itemRestaurantId.toString() === restaurantId.toString();
    });

    if (!allSameRestaurant) {
      return res.status(400).json({ 
        message: 'All items in cart must be from the same restaurant' 
      });
    }

    // Calculate total amount
    let totalAmount = 0;
    const orderItems = cart.items.map(item => {
      const itemTotal = item.dish.price * item.quantity;
      totalAmount += itemTotal;
      return {
        dish: item.dish._id,
        quantity: item.quantity,
        price: item.dish.price
      };
    });

    if (totalAmount <= 0) {
      return res.status(400).json({ 
        message: 'Invalid order total' 
      });
    }

    // Create order
    const order = new Order({
      user: req.user._id,
      restaurant: restaurantId,
      items: orderItems,
      totalAmount,
      deliveryAddress: deliveryAddress.trim(),
      orderNote: orderNote ? orderNote.trim() : '',
      contactPhone: contactPhone ? contactPhone.trim() : '',
      status: 'pending',
      paymentStatus: 'pending'
    });

    await order.save();

    // Clear cart
    cart.items = [];
    await cart.save();

    // Populate order with restaurant and dish details
    // Use separate try-catch to ensure order is returned even if population fails
    try {
      await order.populate('restaurant', 'name');
      await order.populate('items.dish', 'name price');
      
      // Clean up any null dishes (in case a dish was deleted)
      const orderObj = order.toObject();
      if (orderObj.items && Array.isArray(orderObj.items)) {
        orderObj.items = orderObj.items.filter(item => item.dish !== null && item.dish !== undefined);
      }
      
      return res.status(201).json(orderObj);
    } catch (populateError) {
      console.error('Error populating order (order still saved):', populateError);
      // Order is already saved successfully, return it without full population
      // Re-fetch the order to ensure we have the latest data
      try {
        const savedOrder = await Order.findById(order._id).lean();
        if (savedOrder) {
          return res.status(201).json(savedOrder);
        }
      } catch (fetchError) {
        console.error('Error fetching saved order:', fetchError);
      }
      
      // If all else fails, return minimal success response
      // The order is saved, so this is still a success
      return res.status(201).json({
        _id: order._id,
        message: 'Order placed successfully',
        status: 'pending',
        totalAmount: totalAmount,
        deliveryAddress: deliveryAddress.trim()
      });
    }
  } catch (error) {
    console.error('Error creating order:', error);
    // Provide more detailed error message
    if (error.name === 'ValidationError') {
      const errors = Object.values(error.errors).map((e) => e.message);
      return res.status(400).json({ 
        message: 'Validation error', 
        errors 
      });
    }
    res.status(500).json({ 
      message: 'Server error',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

module.exports = router;
