const express = require('express');
const router = express.Router();
const { authenticate, isAdmin } = require('../middleware/auth');
const Restaurant = require('../models/Restaurant');
const Dish = require('../models/Dish');
const Order = require('../models/Order');
const User = require('../models/User');
const DeliveryBoy = require('../models/DeliveryBoy');

// Apply authentication and admin check to all routes
router.use(authenticate);
router.use(isAdmin);

// ========== ANALYTICS ROUTE ==========

// Get dashboard analytics
router.get('/analytics', async (req, res) => {
  try {
    // Get total counts
    const totalUsers = await User.countDocuments();
    const totalRestaurants = await Restaurant.countDocuments();
    const totalDishes = await Dish.countDocuments();
    const totalOrders = await Order.countDocuments();

    // Get revenue statistics
    const revenueData = await Order.aggregate([
      {
        $group: {
          _id: null,
          totalRevenue: { $sum: '$totalAmount' },
          averageOrderValue: { $avg: '$totalAmount' }
        }
      }
    ]);

    const totalRevenue = revenueData[0]?.totalRevenue || 0;
    const averageOrderValue = revenueData[0]?.averageOrderValue || 0;

    // Get order status breakdown
    const orderStatusBreakdown = await Order.aggregate([
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 }
        }
      }
    ]);

    // Get recent orders (last 10)
    const recentOrders = await Order.find()
      .populate('user', 'name email')
      .populate('restaurant', 'name')
      .sort({ createdAt: -1 })
      .limit(10)
      .lean();

    // Get orders by date (last 7 days)
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
    
    const ordersByDate = await Order.aggregate([
      {
        $match: {
          createdAt: { $gte: sevenDaysAgo }
        }
      },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
          count: { $sum: 1 },
          revenue: { $sum: '$totalAmount' }
        }
      },
      {
        $sort: { _id: 1 }
      }
    ]);

    // Get top restaurants by order count
    const topRestaurants = await Order.aggregate([
      {
        $group: {
          _id: '$restaurant',
          orderCount: { $sum: 1 },
          totalRevenue: { $sum: '$totalAmount' }
        }
      },
      {
        $sort: { orderCount: -1 }
      },
      {
        $limit: 5
      },
      {
        $lookup: {
          from: 'restaurants',
          localField: '_id',
          foreignField: '_id',
          as: 'restaurant'
        }
      },
      {
        $unwind: '$restaurant'
      },
      {
        $project: {
          restaurantName: '$restaurant.name',
          orderCount: 1,
          totalRevenue: 1
        }
      }
    ]);

    // Get active vs inactive restaurants
    const activeRestaurants = await Restaurant.countDocuments({ isActive: true });
    const inactiveRestaurants = await Restaurant.countDocuments({ isActive: false });

    // Get available vs unavailable dishes
    const availableDishes = await Dish.countDocuments({ isAvailable: true });
    const unavailableDishes = await Dish.countDocuments({ isAvailable: false });

    res.json({
      totals: {
        users: totalUsers,
        restaurants: totalRestaurants,
        dishes: totalDishes,
        orders: totalOrders
      },
      revenue: {
        total: totalRevenue,
        average: averageOrderValue
      },
      orderStatus: orderStatusBreakdown.reduce((acc, item) => {
        acc[item._id] = item.count;
        return acc;
      }, {}),
      recentOrders,
      ordersByDate,
      topRestaurants,
      restaurants: {
        active: activeRestaurants,
        inactive: inactiveRestaurants
      },
      dishes: {
        available: availableDishes,
        unavailable: unavailableDishes
      }
    });
  } catch (error) {
    console.error('Error fetching analytics:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// ========== RESTAURANT ROUTES ==========

// Get all restaurants
router.get('/restaurants', async (req, res) => {
  try {
    const restaurants = await Restaurant.find().sort({ createdAt: -1 });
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
    if (!restaurant) {
      return res.status(404).json({ message: 'Restaurant not found' });
    }
    res.json(restaurant);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Create restaurant
router.post('/restaurants', async (req, res) => {
  try {
    const restaurant = new Restaurant(req.body);
    await restaurant.save();
    res.status(201).json(restaurant);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Update restaurant
router.put('/restaurants/:id', async (req, res) => {
  try {
    const restaurant = await Restaurant.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );
    if (!restaurant) {
      return res.status(404).json({ message: 'Restaurant not found' });
    }
    res.json(restaurant);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Delete restaurant
router.delete('/restaurants/:id', async (req, res) => {
  try {
    const restaurant = await Restaurant.findByIdAndDelete(req.params.id);
    if (!restaurant) {
      return res.status(404).json({ message: 'Restaurant not found' });
    }
    // Also delete all dishes of this restaurant
    await Dish.deleteMany({ restaurant: req.params.id });
    res.json({ message: 'Restaurant deleted successfully' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// ========== DISH ROUTES ==========

// Get all dishes
router.get('/dishes', async (req, res) => {
  try {
    const dishes = await Dish.find().populate('restaurant', 'name').sort({ createdAt: -1 });
    res.json(dishes);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get dishes by restaurant
router.get('/dishes/restaurant/:restaurantId', async (req, res) => {
  try {
    const dishes = await Dish.find({ restaurant: req.params.restaurantId });
    res.json(dishes);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get single dish
router.get('/dishes/:id', async (req, res) => {
  try {
    const dish = await Dish.findById(req.params.id).populate('restaurant', 'name');
    if (!dish) {
      return res.status(404).json({ message: 'Dish not found' });
    }
    res.json(dish);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Create dish
router.post('/dishes', async (req, res) => {
  try {
    const dish = new Dish(req.body);
    await dish.save();
    await dish.populate('restaurant', 'name');
    res.status(201).json(dish);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Update dish
router.put('/dishes/:id', async (req, res) => {
  try {
    const dish = await Dish.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    ).populate('restaurant', 'name');
    if (!dish) {
      return res.status(404).json({ message: 'Dish not found' });
    }
    res.json(dish);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Delete dish
router.delete('/dishes/:id', async (req, res) => {
  try {
    const dish = await Dish.findByIdAndDelete(req.params.id);
    if (!dish) {
      return res.status(404).json({ message: 'Dish not found' });
    }
    res.json({ message: 'Dish deleted successfully' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// ========== ORDER ROUTES ==========

// Get all orders
router.get('/orders', async (req, res) => {
  try {
    const orders = await Order.find()
      .populate('user', 'name email phone')
      .populate('restaurant', 'name')
      .populate('items.dish', 'name price')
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
    const order = await Order.findById(req.params.id)
      .populate('user', 'name email address phone')
      .populate('restaurant', 'name address phone')
      .populate('items.dish', 'name price image')
      .populate('deliveryBoy', 'name phone');
    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }
    res.json(order);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Update order status (delivery status)
router.put('/orders/:id/status', async (req, res) => {
  try {
    const { status } = req.body;
    const validStatuses = ['pending', 'confirmed', 'preparing', 'out_for_delivery', 'delivered', 'cancelled'];
    
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ message: 'Invalid status' });
    }

    const order = await Order.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    ).populate('user', 'name email phone')
     .populate('restaurant', 'name')
     .populate('items.dish', 'name price');

    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    res.json(order);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Assign delivery boy to an order
router.put('/orders/:id/delivery-person', async (req, res) => {
  try {
    const { deliveryBoyId } = req.body;

    if (!deliveryBoyId) {
      return res.status(400).json({ message: 'Delivery boy is required' });
    }

    const deliveryBoy = await DeliveryBoy.findById(deliveryBoyId);
    if (!deliveryBoy) {
      return res.status(404).json({ message: 'Delivery boy not found' });
    }

    const order = await Order.findByIdAndUpdate(
      req.params.id,
      { deliveryBoy: deliveryBoyId },
      { new: true }
    ).populate('user', 'name email phone')
     .populate('restaurant', 'name')
     .populate('items.dish', 'name price')
     .populate('deliveryBoy', 'name phone');

    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    res.json(order);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// ========== DELIVERY BOY ROUTES ==========

// Get all delivery boys
router.get('/delivery-boys', async (req, res) => {
  try {
    const boys = await DeliveryBoy.find().sort({ createdAt: -1 });
    res.json(boys);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get available delivery boys (not assigned to any active order)
router.get('/delivery-boys/available', async (req, res) => {
  try {
    const assignedIds = await Order.distinct('deliveryBoy', {
      deliveryBoy: { $ne: null },
      status: { $in: ['confirmed', 'preparing', 'out_for_delivery'] }
    });
    const available = await DeliveryBoy.find({
      _id: { $nin: assignedIds },
      isActive: true
    });
    res.json(available);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Create delivery boy
router.post('/delivery-boys', async (req, res) => {
  try {
    const { name, phone } = req.body;
    if (!name || !name.trim()) {
      return res.status(400).json({ message: 'Name is required' });
    }
    if (!phone || !/^[0-9]{10}$/.test(phone.trim())) {
      return res.status(400).json({ message: 'Valid 10-digit phone number is required' });
    }
    const existing = await DeliveryBoy.findOne({ phone: phone.trim() });
    if (existing) {
      return res.status(400).json({ message: 'A delivery boy with this phone number already exists' });
    }
    const boy = new DeliveryBoy({ name: name.trim(), phone: phone.trim() });
    await boy.save();
    res.status(201).json(boy);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Update delivery boy
router.put('/delivery-boys/:id', async (req, res) => {
  try {
    const { name, phone, isActive } = req.body;
    if (phone && !/^[0-9]{10}$/.test(phone.trim())) {
      return res.status(400).json({ message: 'Valid 10-digit phone number is required' });
    }
    const boy = await DeliveryBoy.findByIdAndUpdate(
      req.params.id,
      { ...(name && { name: name.trim() }), ...(phone && { phone: phone.trim() }), ...(isActive !== undefined && { isActive }) },
      { new: true, runValidators: true }
    );
    if (!boy) return res.status(404).json({ message: 'Delivery boy not found' });
    res.json(boy);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Delete delivery boy
router.delete('/delivery-boys/:id', async (req, res) => {
  try {
    const boy = await DeliveryBoy.findByIdAndDelete(req.params.id);
    if (!boy) return res.status(404).json({ message: 'Delivery boy not found' });
    res.json({ message: 'Delivery boy deleted successfully' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// ========== USER MANAGEMENT ROUTES ==========

// Get all users
router.get('/users', async (req, res) => {
  try {
    const users = await User.find().select('-password').sort({ createdAt: -1 });
    res.json(users);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get single user
router.get('/users/:id', async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select('-password');
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    res.json(user);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Update user
router.put('/users/:id', async (req, res) => {
  try {
    const { password, ...updateData } = req.body;
    const user = await User.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true, runValidators: true }
    ).select('-password');
    
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    res.json(user);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Delete user
router.delete('/users/:id', async (req, res) => {
  try {
    const user = await User.findByIdAndDelete(req.params.id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    res.json({ message: 'User deleted successfully' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
