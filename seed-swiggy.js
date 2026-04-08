const mongoose = require('mongoose');
require('dotenv').config();

const Restaurant = require('./models/Restaurant');
const Dish = require('./models/Dish');

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/foody';

const S = 'https://media-assets.swiggy.com/swiggy/image/upload/fl_lossy,f_auto,q_auto,w_660';
const F = 'https://media-assets.swiggy.com/swiggy/image/upload/fl_lossy,f_auto,q_auto,w_300,h_300,c_fit';

const restaurants = [
  {
    name: 'Charcoal Eats - Biryani & Beyond',
    description: 'Signature biryani bowls slow-cooked with fragrant basmati rice in lightly smoked flavourful gravy infused with in-house aromatic spices.',
    image: `${S}/RX_THUMBNAIL/IMAGES/VENDOR/2025/6/6/6096606d-fb9a-4b2e-a22b-48ee063a2c53_328878.jpg`,
    cuisine: 'Biryani',
    address: 'Office No 29, Swastik Ind Estate, CST Road, Kalina, Santacruz East, Mumbai',
    phone: '+919876543201',
    rating: 4.4,
    deliveryTime: 25,
    dishes: [
      { name: 'Charcoal Veg Biryani Bowl', description: 'Signature vegetables slow-cooked with fragrant basmati rice in a lightly smoked flavourful gravy infused with in-house aromatic spices, served with cooling raita.', price: 299, image: `${F}/FOOD_CATALOG/IMAGES/CMS/2025/5/23/364eb00e-b639-4118-b324-960ab6164712_b3265ac2-ab70-4695-82bf-5197efa2e5fa.jpg`, category: 'Biryani' },
      { name: 'Hyderabadi Dum Chicken Biryani', description: 'Made with a secret Hyderabadi spice mix that soaks the succulent chicken layered with mint infused basmati rice.', price: 329, image: `${F}/FOOD_CATALOG/IMAGES/CMS/2025/5/11/4c5f81d6-b2b8-4505-923e-68e5eb063fad_c058b7a1-8d55-45ea-9ce0-587452754772.jpeg`, category: 'Biryani' },
      { name: 'Paneer Tikka Biryani', description: 'Fragrant layered biryani featuring tender paneer tikka pieces offering a rich aroma and a perfectly balanced satisfying flavor.', price: 349, image: `${F}/FOOD_CATALOG/IMAGES/CMS/2025/11/17/e1aa795c-1239-4494-b46a-dc521a90ff6b_822fe153-5675-4cd3-8623-82842c5c1ce8.jpg`, category: 'Biryani' },
      { name: 'Egg Biryani', description: 'Aromatic basmati rice layered with boiled eggs and a blend of traditional biryani spices.', price: 249, image: `${F}/FOOD_CATALOG/IMAGES/CMS/2025/7/18/b73f4a71-616a-4d44-a1bd-a6a3c1249ac5_73fc34c3-c30b-46e1-a1b2-bb133e05ab80.jpeg`, category: 'Biryani' },
      { name: 'Chicken Seekh Kebab', description: 'Succulent minced chicken kebabs seasoned with aromatic spices and grilled on skewers over charcoal.', price: 249, image: `${F}/02c8e7d8b6620619cdc054a042e64015`, category: 'Starters' },
      { name: 'Chicken Tikka', description: 'Boneless chicken chunks marinated in yogurt and spices, grilled in tandoor to smoky perfection.', price: 229, image: `${F}/FOOD_CATALOG/IMAGES/CMS/2025/5/17/dd0dde9c-1129-4d4e-a8b8-90f6da94adbf_c39620e2-bcd7-4dde-ad53-939300a140b8.jpg`, category: 'Starters' },
      { name: 'Gulab Jamun', description: 'Soft melt-in-the-mouth desi meetha made from khoya, deep-fried until golden and soaked in fragrant sugar syrup.', price: 79, image: `${F}/FOOD_CATALOG/IMAGES/CMS/2025/5/19/98efde38-bb5c-44d8-890e-dd27e8403cde_3e08f8f7-cbbb-420e-b076-5eb3248739f0.jpg`, category: 'Desserts' },
      { name: 'Shahi Tukda', description: 'Royal Mughlai dessert made with fried bread soaked in sweetened milk and topped with nuts.', price: 79, image: `${F}/FOOD_CATALOG/IMAGES/CMS/2025/5/19/440d941e-d431-49b5-85a3-6f6abcab14c0_b5b95955-923b-4928-b0a1-9ea150391d39.jpg`, category: 'Desserts' },
      { name: 'Masala Lemonade', description: 'Refreshing lemonade with a twist of Indian masala spices, perfectly chilled.', price: 59, image: `${F}/FOOD_CATALOG/IMAGES/CMS/2025/12/30/8b2167de-91e0-4a01-b54b-aed70e25979b_66ed13b8-3952-48ad-bfdc-688c1f77566b.jpg`, category: 'Beverages' },
      { name: 'Dal Makhani', description: 'Black lentils and kidney beans slow-cooked overnight with butter and cream for a rich flavor.', price: 219, image: `${F}/FOOD_CATALOG/IMAGES/CMS/2025/4/23/7d03f473-94fa-4977-9e9f-363735c936b3_b64c6a3d-8b76-4f0a-9813-d802bcd64cca.jpeg`, category: 'Main Course' },
    ]
  },
  {
    name: 'Persian Darbar',
    description: 'Legendary Mughlai restaurant known for rich biryanis, succulent kebabs, and authentic North Indian cuisine since decades.',
    image: `${S}/7aeb2bbff29d99d6e986240911ce0e71`,
    cuisine: 'Mughlai',
    address: 'Shop No.17, Kanakia Zillon Bldg, LBS Road, Kurla West, Mumbai 400070',
    phone: '+919876543202',
    rating: 4.3,
    deliveryTime: 25,
    dishes: [
      { name: 'Chicken Tikka Biryani', description: 'Flavorful biryani crafted with juicy chicken tikka pieces combining depth, aroma, and a wholesome hearty taste.', price: 440, image: `${F}/FOOD_CATALOG/IMAGES/CMS/2025/11/17/cceeafea-b37b-4b02-a89c-473e523051da_f4be5b15-7e75-4383-b8eb-ac1f6ff28f26.jpg`, category: 'Biryani' },
      { name: 'Mutton Seekh Kebab', description: 'Minced mutton mixed with herbs and spices, shaped on skewers and grilled over charcoal flame.', price: 299, image: `${F}/FOOD_CATALOG/IMAGES/CMS/2024/8/2/afad53f6-07f2-427f-98ee-58d729624ba3_24d5bfea-8e64-4e00-bc0c-c2d9dff50d59.jpg`, category: 'Starters' },
      { name: 'Butter Chicken', description: 'Tandoori chicken simmered in a velvety tomato-butter gravy with cream and aromatic spices.', price: 320, image: `${F}/FOOD_CATALOG/IMAGES/CMS/2024/9/5/d6347daa-f0d0-407e-8b03-22f89040aa06_03f75b02-0330-4b8c-845f-969b0afb543b.JPG`, category: 'Main Course' },
      { name: 'Mutton Rogan Josh', description: 'Tender mutton pieces slow-cooked in a rich Kashmiri-style gravy with aromatic spices.', price: 380, image: `${F}/3f94f870710ee090630182a779bfe966`, category: 'Main Course' },
      { name: 'Chicken Malai Tikka', description: 'Creamy, melt-in-mouth chicken tikka marinated with cheese, cream, and mild spices.', price: 280, image: `${F}/FOOD_CATALOG/IMAGES/CMS/2025/5/17/a84ee48b-15e2-44f2-9b20-49ed3987c07c_d1a37fb9-48fa-4803-b2d4-33940c973eb0.jpg`, category: 'Starters' },
      { name: 'Garlic Naan', description: 'Soft leavened bread topped with garlic and butter, baked in a traditional clay tandoor.', price: 69, image: `${F}/FOOD_CATALOG/IMAGES/CMS/2024/9/5/dfafb0a6-8b48-4621-ba6a-de21404d6a1c_236ebdc6-9aa1-4a4e-8ce7-0a723fa1be9c.JPG`, category: 'Breads' },
      { name: 'Chicken Shawarma Roll', description: 'Juicy chicken strips wrapped in soft rumali roti with garlic sauce, pickled vegetables, and fresh herbs.', price: 189, image: `${F}/FOOD_CATALOG/IMAGES/CMS/2025/8/16/8b4ee059-b6a3-4f74-9c00-fefe5dfa9a53_819e97d9-e90e-4455-9152-8804df54a0c3.jpg`, category: 'Rolls' },
      { name: 'Paneer Butter Masala', description: 'Cottage cheese cubes in a rich, creamy tomato-based gravy with butter and spices.', price: 260, image: `${F}/FOOD_CATALOG/IMAGES/CMS/2024/3/21/c277a81e-4ff8-4453-b246-331cffb910d8_82772594-a952-4395-b88c-b1c224193b63.jpg`, category: 'Main Course' },
      { name: 'Rasmalai', description: 'Soft cottage cheese dumplings soaked in sweetened saffron-cardamom flavored milk.', price: 99, image: `${F}/FOOD_CATALOG/IMAGES/CMS/2024/12/23/83e1e641-db89-47a5-922e-28e3d08fdfa3_17ded547-9439-4ebf-b975-f8e7ec035980.jpeg`, category: 'Desserts' },
      { name: 'Cold Coffee', description: 'Creamy iced coffee blended to perfection, a refreshing beverage.', price: 89, image: `${F}/FOOD_CATALOG/IMAGES/CMS/2025/2/26/c0b25eec-13a4-4e66-8d91-f6deafd015fe_a5be9c09-e8ec-4aa9-8a82-5a3e38ce921f.jpg`, category: 'Beverages' },
    ]
  },
  {
    name: "Haldiram's Restaurant",
    description: 'Iconic Indian restaurant chain serving authentic North Indian, South Indian, chaat, Chinese, and fast food with consistent quality.',
    image: `${S}/RX_THUMBNAIL/IMAGES/VENDOR/2026/3/2/bad38291-e951-4b94-b1a0-0edd1068cd81_531654.JPG`,
    cuisine: 'North Indian',
    address: 'Unit No S-23, Phoenix Market City, LBS Marg, Kurla West, Mumbai 400070',
    phone: '+919876543203',
    rating: 4.0,
    deliveryTime: 35,
    dishes: [
      { name: 'Ghee Roast Masala Dosa', description: 'Golden-brown dosa cooked in ghee, filled with spiced potato masala, served with sambar and coconut chutney.', price: 179, image: `${F}/FOOD_CATALOG/IMAGES/CMS/2025/8/29/f0700ef4-7c44-4d4e-a521-c61036f90ec1_44aaeb75-fc00-4cb5-a2b6-f86eaa523d73.jpg_compressed`, category: 'South Indian' },
      { name: 'Cheese Masala Dosa', description: 'Golden-brown dosa stuffed with cheese and spiced potatoes, served with sambar and coconut chutney.', price: 199, image: `${F}/FOOD_CATALOG/IMAGES/CMS/2025/8/29/919d03b3-7bf0-468c-9465-6bdc9e2e4abe_eacd269b-b7ae-422c-8f05-ed1a283d88fa.jpg_compressed`, category: 'South Indian' },
      { name: 'Chole Bhature', description: 'Fluffy deep-fried bread served with spicy chickpea curry, a classic North Indian comfort food.', price: 169, image: `${F}/FOOD_CATALOG/IMAGES/CMS/2024/3/9/cf4996e5-09ad-4aba-91bc-254e70f3a114_989c0d8e-6c30-424e-9a99-9d6a33cc177b`, category: 'North Indian' },
      { name: 'Pav Bhaji', description: 'Spiced mashed vegetable curry served with buttered soft bread rolls, Mumbai street food classic.', price: 149, image: `${F}/FOOD_CATALOG/IMAGES/CMS/2024/7/30/806aa3e4-f8f1-4cc7-9aa9-58ed6aa0c9c9_07ff3c41-492b-49f1-8208-eed014591e66.png_compressed`, category: 'Street Food' },
      { name: 'Paneer Tikka', description: 'Cottage cheese cubes marinated in spiced yogurt and grilled to perfection in tandoor.', price: 219, image: `${F}/FOOD_CATALOG/IMAGES/CMS/2025/7/18/1c4939aa-7a2f-4984-9cbc-195f8e4413bf_9c3a7e22-b72c-42c9-ba9a-3f72e90f246e.jpg`, category: 'Starters' },
      { name: 'Samosa', description: 'Crispy pastry filled with spiced potatoes and peas, deep-fried to golden perfection.', price: 49, image: `${F}/FOOD_CATALOG/IMAGES/CMS/2025/6/6/4eef512a-d33d-42d8-ad79-f88028706fc6_82a3d27e-a1e0-4030-b77a-1e16723fc381.JPG_compressed`, category: 'Snacks' },
      { name: 'Veg Hakka Noodles', description: 'Stir-fried noodles tossed with fresh vegetables and Indo-Chinese sauces.', price: 169, image: `${F}/aidrmxrd471pchqd8dai`, category: 'Chinese' },
      { name: 'Idli Sambar', description: 'Soft steamed rice cakes served with piping hot sambar and coconut chutney.', price: 100, image: `${F}/5a86293f7233cdcd4f5dd541412edd50`, category: 'South Indian' },
      { name: 'Gulab Jamun', description: 'Soft deep-fried balls made from khoya, soaked in sugar syrup. Sweet, juicy, and melts in the mouth.', price: 39, image: `${F}/FOOD_CATALOG/IMAGES/CMS/2025/9/3/a76076ab-96fe-4486-8156-f1acd4ece106_1be0f115-cc78-4e29-a161-b701b7ca7201.jpg_compressed`, category: 'Desserts' },
      { name: 'Mango Milkshake', description: 'Thick and creamy milkshake made with Alphonso mango pulp and fresh milk.', price: 129, image: `${F}/FOOD_CATALOG/IMAGES/CMS/2025/7/15/0fc39308-77fc-40d7-a0cf-82cb9954b055_9fa0c46d-0d73-4939-a313-25a2a7472b00.jpg`, category: 'Beverages' },
    ]
  },
  {
    name: 'Pizza Hut',
    description: 'World-famous pizza chain serving hand-tossed, pan, and stuffed crust pizzas with a variety of toppings.',
    image: `${S}/RX_THUMBNAIL/IMAGES/VENDOR/2026/2/12/21d8440a-d370-4e71-a7cc-77d56cc06174_9862.JPG`,
    cuisine: 'Pizzas',
    address: 'Bandra Kurla Complex, Bandra, Mumbai',
    phone: '+919876543204',
    rating: 4.1,
    deliveryTime: 30,
    dishes: [
      { name: 'Margherita Pizza', description: 'Classic delight with 100% real mozzarella cheese on a hand-tossed base with rich tomato sauce.', price: 199, image: `${F}/54047975fc51fe38f0b695ce6b2bf2e0`, category: 'Pizzas' },
      { name: 'Classic Margherita Pizza', description: 'Freshly baked thin crust pizza with San Marzano tomato sauce and premium mozzarella cheese.', price: 249, image: `${F}/FOOD_CATALOG/IMAGES/CMS/2026/2/12/b331bddd-e8d1-4a51-9a0a-ff055fa3a1dd_cc428a03-91a9-4070-bb89-a9a415011aa9.png`, category: 'Pizzas' },
      { name: 'Pepperoni Feast Pizza', description: 'Double pepperoni loaded generously on a bed of mozzarella cheese.', price: 449, image: `${F}/a5b6aa4ef00d9aec36295816fd8d5d00`, category: 'Pizzas' },
      { name: 'Chicken Seekh Kebab Pizza', description: 'Pizza topped with pieces of chicken seekh kebab, capsicum, onion, jalapeno on a cheesy mozzarella base.', price: 319, image: `${F}/FOOD_CATALOG/IMAGES/CMS/2025/6/26/8e165421-e1e1-47f2-a33d-2c6abccc09ff_d2ccc81e-db89-437a-b966-652f61b4f972.jpg`, category: 'Pizzas' },
      { name: 'Paneer Tikka Stuffed Garlic Bread', description: 'Freshly baked garlic bread stuffed with paneer tikka butter masala filling.', price: 195, image: `${F}/FOOD_CATALOG/IMAGES/CMS/2025/5/8/7001106e-5fda-428a-8648-15460c6aa5de_27dbbba5-a6e8-44e6-9fc7-585b7de2bd76.JPG`, category: 'Sides' },
      { name: 'Chicken Wings', description: 'Crispy fried chicken wings tossed in spicy peri-peri seasoning.', price: 249, image: `${F}/yvfrfy2lzj95asps50eq`, category: 'Sides' },
      { name: 'Chocolate Lava Cake', description: 'Warm chocolate cake with a gooey molten chocolate center, a perfect sweet ending.', price: 109, image: `${F}/FOOD_CATALOG/IMAGES/CMS/2026/1/26/91859d80-0804-4cfa-a65c-0addfc7fda99_6d347810-d6c7-410c-b3c6-a295dbca65cf.png`, category: 'Desserts' },
      { name: 'Chicken Seekh Kebab Roll', description: 'Juicy chicken seekh kebab wrapped in a soft flatbread with tangy sauce and fresh veggies.', price: 169, image: `${F}/FOOD_CATALOG/IMAGES/CMS/2024/3/11/f5b6b921-6027-4c12-989a-f1cb4d6e7e47_bca440e4-c15e-4c21-a87b-8d370b750dae.png_compressed`, category: 'Rolls' },
      { name: 'Veg Spring Rolls', description: 'Crispy fried rolls stuffed with shredded vegetables and glass noodles.', price: 149, image: `${F}/FOOD_CATALOG/IMAGES/CMS/2026/1/12/1f41fc82-c8ef-48e6-82b8-4ddaccf3e076_b7feedb3-2669-455c-b044-1f64360acac3.jpg`, category: 'Starters' },
      { name: 'Cold Coffee', description: 'Chilled creamy iced coffee to complement your meal.', price: 99, image: `${F}/FOOD_CATALOG/IMAGES/CMS/2025/2/26/c0b25eec-13a4-4e66-8d91-f6deafd015fe_a5be9c09-e8ec-4aa9-8a82-5a3e38ce921f.jpg`, category: 'Beverages' },
    ]
  },
  {
    name: 'Wow! Momo',
    description: "India's largest momos chain serving steamed, fried, and baked momos with unique fillings and dipping sauces.",
    image: `${S}/RX_THUMBNAIL/IMAGES/VENDOR/2025/6/30/6514c30e-72b7-46ba-9b53-1db9ee2f8bfc_41471.jpg`,
    cuisine: 'Chinese',
    address: 'Kurla West, Mumbai',
    phone: '+919876543205',
    rating: 4.0,
    deliveryTime: 40,
    dishes: [
      { name: 'Chicken Cheese Momos', description: 'Tender steamed dumplings filled with minced chicken and melted cheese, served with spicy red chutney.', price: 179, image: `${F}/FOOD_CATALOG/IMAGES/CMS/2026/1/9/a0c86370-ae19-41e1-8820-b5cc04cac1cc_0a4f915a-ff68-4b31-a8b0-b4b57f914aa0.jpg`, category: 'Momos' },
      { name: 'Veg Hakka Noodles', description: 'Stir-fried noodles tossed with fresh vegetables and Indo-Chinese sauces.', price: 149, image: `${F}/aidrmxrd471pchqd8dai`, category: 'Noodles' },
      { name: 'Chicken Seekh Kebab', description: 'Juicy tender minced chicken kebab, a delectable treat for meat lovers.', price: 159, image: `${F}/FOOD_CATALOG/IMAGES/CMS/2026/1/12/13b123d2-7a36-4b78-9ddb-2dd6a7a9a40b_8a286f57-8b1b-4006-8852-fb43c2a07ae0.JPG`, category: 'Starters' },
      { name: 'Veg Spring Rolls', description: 'Crispy fried rolls stuffed with shredded vegetables and glass noodles.', price: 109, image: `${F}/FOOD_CATALOG/IMAGES/CMS/2026/1/12/1f41fc82-c8ef-48e6-82b8-4ddaccf3e076_b7feedb3-2669-455c-b044-1f64360acac3.jpg`, category: 'Starters' },
      { name: 'Chicken Tikka', description: 'Boneless chicken chunks marinated in yogurt and spices, grilled to perfection.', price: 199, image: `${F}/FOOD_CATALOG/IMAGES/CMS/2025/5/17/dd0dde9c-1129-4d4e-a8b8-90f6da94adbf_c39620e2-bcd7-4dde-ad53-939300a140b8.jpg`, category: 'Starters' },
      { name: 'Dal Makhani', description: 'Black lentils and kidney beans slow-cooked with butter and cream for a rich flavor.', price: 169, image: `${F}/FOOD_CATALOG/IMAGES/CMS/2025/4/23/7d03f473-94fa-4977-9e9f-363735c936b3_b64c6a3d-8b76-4f0a-9813-d802bcd64cca.jpeg`, category: 'Main Course' },
      { name: 'Garlic Naan', description: 'Soft leavened bread topped with garlic and butter, baked in clay tandoor.', price: 59, image: `${F}/FOOD_CATALOG/IMAGES/CMS/2024/9/5/dfafb0a6-8b48-4621-ba6a-de21404d6a1c_236ebdc6-9aa1-4a4e-8ce7-0a723fa1be9c.JPG`, category: 'Breads' },
      { name: 'Gulab Jamun', description: 'World Peace in a dessert! Soft melt-in-your-mouth dumplings soaked in sugar syrup.', price: 60, image: `${F}/FOOD_CATALOG/IMAGES/CMS/2025/12/17/6f592952-6769-4a34-b975-95f0b71e7c9d_f1b82014-fb89-4b4f-9995-8ae98c8fc7e3.jpg`, category: 'Desserts' },
      { name: 'Masala Lemonade', description: 'Refreshing lemonade with Indian masala spices, perfectly chilled.', price: 59, image: `${F}/FOOD_CATALOG/IMAGES/CMS/2025/12/30/8b2167de-91e0-4a01-b54b-aed70e25979b_66ed13b8-3952-48ad-bfdc-688c1f77566b.jpg`, category: 'Beverages' },
      { name: 'Chocolate Cake', description: 'Rich chocolate cake layered with smooth chocolate ganache.', price: 119, image: `${F}/FOOD_CATALOG/IMAGES/CMS/2026/1/26/91859d80-0804-4cfa-a65c-0addfc7fda99_6d347810-d6c7-410c-b3c6-a295dbca65cf.png`, category: 'Desserts' },
    ]
  },
  {
    name: 'NIC Ice Creams',
    description: 'Natural Ice Creams made with real fruits and milk, offering a wide range of unique Indian-inspired ice cream flavors.',
    image: `${S}/RX_THUMBNAIL/IMAGES/VENDOR/2026/2/4/8d0ad246-fc2c-4ec2-87de-1a8a546b69cc_81626.JPG`,
    cuisine: 'Desserts',
    address: 'Siddharth Nagar, Mumbai',
    phone: '+919876543206',
    rating: 4.8,
    deliveryTime: 25,
    dishes: [
      { name: 'Mix Ice Cream Falooda', description: 'Classic Indian falooda with mixed ice cream, vermicelli, rose syrup, and basil seeds.', price: 159, image: `${F}/FOOD_CATALOG/IMAGES/CMS/2025/7/15/a633bf12-7945-4a2d-b26b-199854b436e4_94c64bde-dc7d-4aeb-90ac-60b3664270f4.jpg`, category: 'Ice Cream' },
      { name: 'Gulab Jamun', description: 'Warm spongy milk-solid dumplings drenched in fragrant cardamom-rose sugar syrup.', price: 79, image: `${F}/FOOD_CATALOG/IMAGES/CMS/2024/9/30/08becc2a-dedd-409e-9336-e0bd345d1730_13c66978-4d01-4cf0-8775-44a7c1775423.jpg`, category: 'Desserts' },
      { name: 'Rasmalai', description: 'Soft cottage cheese dumplings soaked in sweetened saffron-cardamom flavored milk.', price: 89, image: `${F}/FOOD_CATALOG/IMAGES/CMS/2024/12/23/83e1e641-db89-47a5-922e-28e3d08fdfa3_17ded547-9439-4ebf-b975-f8e7ec035980.jpeg`, category: 'Desserts' },
      { name: 'Chocolate Cake', description: 'Rich moist chocolate cake layered with velvety chocolate frosting.', price: 139, image: `${F}/FOOD_CATALOG/IMAGES/CMS/2026/1/26/91859d80-0804-4cfa-a65c-0addfc7fda99_6d347810-d6c7-410c-b3c6-a295dbca65cf.png`, category: 'Desserts' },
      { name: 'Mango Milkshake', description: 'Thick and creamy milkshake made with Alphonso mango pulp and fresh milk.', price: 129, image: `${F}/FOOD_CATALOG/IMAGES/CMS/2025/7/15/0fc39308-77fc-40d7-a0cf-82cb9954b055_9fa0c46d-0d73-4939-a313-25a2a7472b00.jpg`, category: 'Beverages' },
      { name: 'Cold Coffee', description: 'Creamy iced coffee blended to perfection, a refreshing classic.', price: 99, image: `${F}/FOOD_CATALOG/IMAGES/CMS/2025/2/26/c0b25eec-13a4-4e66-8d91-f6deafd015fe_a5be9c09-e8ec-4aa9-8a82-5a3e38ce921f.jpg`, category: 'Beverages' },
      { name: 'Shahi Tukda', description: 'Royal dessert of fried bread soaked in sweetened milk, garnished with nuts and saffron.', price: 89, image: `${F}/FOOD_CATALOG/IMAGES/CMS/2025/5/19/440d941e-d431-49b5-85a3-6f6abcab14c0_b5b95955-923b-4928-b0a1-9ea150391d39.jpg`, category: 'Desserts' },
      { name: 'Samosa', description: 'Crispy pastry filled with spiced potatoes and peas, deep-fried golden.', price: 49, image: `${F}/FOOD_CATALOG/IMAGES/CMS/2025/6/6/4eef512a-d33d-42d8-ad79-f88028706fc6_82a3d27e-a1e0-4030-b77a-1e16723fc381.JPG_compressed`, category: 'Snacks' },
      { name: 'Pav Bhaji', description: 'Spiced mashed vegetable curry served with buttered bread rolls.', price: 129, image: `${F}/FOOD_CATALOG/IMAGES/CMS/2024/7/30/806aa3e4-f8f1-4cc7-9aa9-58ed6aa0c9c9_07ff3c41-492b-49f1-8208-eed014591e66.png_compressed`, category: 'Street Food' },
      { name: 'Masala Lemonade', description: 'Refreshing tangy lemonade with a hint of Indian masala spices.', price: 69, image: `${F}/FOOD_CATALOG/IMAGES/CMS/2025/12/30/8b2167de-91e0-4a01-b54b-aed70e25979b_66ed13b8-3952-48ad-bfdc-688c1f77566b.jpg`, category: 'Beverages' },
    ]
  },
  {
    name: 'Harvest Salad Co',
    description: 'Health-focused restaurant offering fresh, customizable salads, grain bowls, and wholesome meals for the fitness-conscious.',
    image: `${S}/RX_THUMBNAIL/IMAGES/VENDOR/2025/8/12/fb6a2ba2-11f0-4ce0-924f-9df51d7a6ddd_699105.JPG`,
    cuisine: 'Healthy Food',
    address: 'Kalina CST Road, Santacruz East, Mumbai',
    phone: '+919876543207',
    rating: 4.6,
    deliveryTime: 30,
    dishes: [
      { name: 'Caesar Salad', description: 'Crisp romaine lettuce with parmesan, croutons, and creamy Caesar dressing.', price: 299, image: `${F}/f6e42e8c5edc6a34d51144fb6847dfef`, category: 'Salads' },
      { name: 'Paneer Tikka', description: 'Cottage cheese cubes marinated in spiced yogurt and grilled in tandoor.', price: 249, image: `${F}/FOOD_CATALOG/IMAGES/CMS/2025/7/18/1c4939aa-7a2f-4984-9cbc-195f8e4413bf_9c3a7e22-b72c-42c9-ba9a-3f72e90f246e.jpg`, category: 'Starters' },
      { name: 'Mushroom Masala', description: 'Fresh mushrooms tossed in a flavorful Indian masala gravy with aromatic spices.', price: 229, image: `${F}/FOOD_CATALOG/IMAGES/CMS/2024/3/11/ea299404-dcf1-4f71-a7aa-e4e31fd396ca_b16b2658-41c0-4a01-aa77-a5a22fc1c9bf.png_compressed`, category: 'Main Course' },
      { name: 'Masala Dosa', description: 'Crispy golden crepe stuffed with spiced potato filling, served with sambar and chutneys.', price: 170, image: `${F}/1efa567f9198447bb9cdd27b577fd02e`, category: 'South Indian' },
      { name: 'Chole Bhature', description: 'Fluffy deep-fried bread served with spicy chickpea curry.', price: 169, image: `${F}/FOOD_CATALOG/IMAGES/CMS/2024/3/9/cf4996e5-09ad-4aba-91bc-254e70f3a114_989c0d8e-6c30-424e-9a99-9d6a33cc177b`, category: 'North Indian' },
      { name: 'Idli Sambar', description: 'Soft steamed rice cakes served with piping hot sambar and coconut chutney.', price: 100, image: `${F}/5a86293f7233cdcd4f5dd541412edd50`, category: 'South Indian' },
      { name: 'Veg Spring Rolls', description: 'Crispy fried rolls stuffed with shredded vegetables and glass noodles.', price: 149, image: `${F}/FOOD_CATALOG/IMAGES/CMS/2026/1/12/1f41fc82-c8ef-48e6-82b8-4ddaccf3e076_b7feedb3-2669-455c-b044-1f64360acac3.jpg`, category: 'Starters' },
      { name: 'Filter Coffee', description: 'Authentic South Indian filter coffee brewed with chicory, served frothy.', price: 60, image: `${F}/FOOD_CATALOG/IMAGES/CMS/2025/9/25/e1cdeb40-dbd9-4b9f-b1aa-02a7063645d5_71587193-922e-4757-a670-da517427d442.png`, category: 'Beverages' },
      { name: 'Samosa', description: 'Crispy pastry filled with spiced potatoes and peas, deep-fried golden.', price: 49, image: `${F}/FOOD_CATALOG/IMAGES/CMS/2025/6/6/4eef512a-d33d-42d8-ad79-f88028706fc6_82a3d27e-a1e0-4030-b77a-1e16723fc381.JPG_compressed`, category: 'Snacks' },
      { name: 'Mango Milkshake', description: 'Thick and creamy milkshake made with Alphonso mango pulp and fresh milk.', price: 129, image: `${F}/FOOD_CATALOG/IMAGES/CMS/2025/7/15/0fc39308-77fc-40d7-a0cf-82cb9954b055_9fa0c46d-0d73-4939-a313-25a2a7472b00.jpg`, category: 'Beverages' },
    ]
  },
  {
    name: 'Krishna Lunch Home',
    description: 'Authentic Mangalorean and South Indian restaurant known for fresh seafood, neer dosa, and traditional coastal flavors.',
    image: `${S}/zqwjxmmckjozrqczxlqs`,
    cuisine: 'South Indian',
    address: 'Dadarkar Building, ST Road, Chembur Naka, Chembur, Mumbai',
    phone: '+919876543208',
    rating: 4.5,
    deliveryTime: 35,
    dishes: [
      { name: 'Plate Neer Dosa', description: 'Beautiful thin and lacy crepes made with ground rice batter, vegan and gluten-free with super soft texture.', price: 120, image: `${F}/FOOD_CATALOG/IMAGES/CMS/2024/9/21/0daaa264-539b-4a0f-97c8-8086f73177e5_07c52619-cbbe-4874-9739-698527375506.jpg`, category: 'South Indian' },
      { name: 'Fish Fry', description: 'Fresh fish fillets coated in semolina and spices, shallow-fried until golden and crispy.', price: 240, image: `${F}/msrb24yghv2hzarh1wbi`, category: 'Seafood' },
      { name: 'Prawn Curry', description: 'Coastal Mangalorean prawn curry cooked in spicy coconut-based gravy with tamarind.', price: 320, image: `${F}/uyw4vtiwuvcwgs1t4sdm`, category: 'Seafood' },
      { name: 'Chicken Tikka', description: 'Boneless chicken marinated in yogurt and spices, grilled to smoky perfection.', price: 260, image: `${F}/FOOD_CATALOG/IMAGES/CMS/2025/5/17/dd0dde9c-1129-4d4e-a8b8-90f6da94adbf_c39620e2-bcd7-4dde-ad53-939300a140b8.jpg`, category: 'Starters' },
      { name: 'Masala Dosa', description: 'Crispy golden crepe stuffed with spiced potato filling, served with sambar and chutneys.', price: 150, image: `${F}/1efa567f9198447bb9cdd27b577fd02e`, category: 'South Indian' },
      { name: 'Dal Makhani', description: 'Black lentils slow-cooked overnight with butter and cream.', price: 200, image: `${F}/FOOD_CATALOG/IMAGES/CMS/2025/4/23/7d03f473-94fa-4977-9e9f-363735c936b3_b64c6a3d-8b76-4f0a-9813-d802bcd64cca.jpeg`, category: 'Main Course' },
      { name: 'Butter Chicken', description: 'Tandoori chicken in velvety tomato-butter gravy with cream.', price: 280, image: `${F}/FOOD_CATALOG/IMAGES/CMS/2024/9/5/d6347daa-f0d0-407e-8b03-22f89040aa06_03f75b02-0330-4b8c-845f-969b0afb543b.JPG`, category: 'Main Course' },
      { name: 'Garlic Naan', description: 'Soft bread topped with garlic and butter, baked in tandoor.', price: 60, image: `${F}/FOOD_CATALOG/IMAGES/CMS/2024/9/5/dfafb0a6-8b48-4621-ba6a-de21404d6a1c_236ebdc6-9aa1-4a4e-8ce7-0a723fa1be9c.JPG`, category: 'Breads' },
      { name: 'Gulab Jamun', description: 'Classic Indian dessert - soft fried dumplings soaked in rose water sugar syrup.', price: 60, image: `${F}/FOOD_CATALOG/IMAGES/CMS/2024/6/3/f4173984-235b-486d-96a3-dc1852a392f6_c41008ba-19e8-47d0-ab16-d18c25373608.jpg`, category: 'Desserts' },
      { name: 'Filter Coffee', description: 'Authentic South Indian filter coffee brewed with chicory.', price: 50, image: `${F}/FOOD_CATALOG/IMAGES/CMS/2025/9/25/e1cdeb40-dbd9-4b9f-b1aa-02a7063645d5_71587193-922e-4757-a670-da517427d442.png`, category: 'Beverages' },
    ]
  },
  {
    name: 'House of Biryan',
    description: 'Biryani specialist serving authentic Hyderabadi dum biryani, kepsa rice, and flavorful kebabs with traditional recipes.',
    image: `${S}/RX_THUMBNAIL/IMAGES/VENDOR/2025/8/19/c9bece31-2739-415f-9b5e-945eb83d7c7f_790316.jpg`,
    cuisine: 'Biryani',
    address: 'Shop No 1, Opposite Corporate Park, Sion Trombay Road, Chembur, Mumbai',
    phone: '+919876543209',
    rating: 4.3,
    deliveryTime: 30,
    dishes: [
      { name: 'Chicken Tikka Kepsa Biryani', description: 'Traditionally smoked and charcoal-cooked chicken tikka simmered in biryani gravy topped with burnt garlic kepsa rice.', price: 359, image: `${F}/FOOD_CATALOG/IMAGES/CMS/2025/10/13/179ba968-5134-4b4a-b1ab-7bfd1f4981e1_76e68e27-eac0-473f-b03a-b2e78dc0d631.jpg`, category: 'Biryani' },
      { name: 'Hyderabadi Dum Chicken Biryani', description: 'Slow-cooked chicken layered with aromatic basmati rice, saffron, and traditional Hyderabadi spices.', price: 329, image: `${F}/FOOD_CATALOG/IMAGES/CMS/2025/5/11/4c5f81d6-b2b8-4505-923e-68e5eb063fad_c058b7a1-8d55-45ea-9ce0-587452754772.jpeg`, category: 'Biryani' },
      { name: 'Chicken Reshmi Seekh Kebab', description: 'Sigdi-cooked chicken seekh kebab cooked in dum in a handi with cream and butter, coated in Lucknowi spices.', price: 389, image: `${F}/FOOD_CATALOG/IMAGES/CMS/2026/1/16/37fa9a07-c69c-4d57-b553-f5928ce1a546_c822b4ec-b962-4604-a3aa-514c6df2eaff.jpg`, category: 'Starters' },
      { name: 'Egg Biryani', description: 'Aromatic basmati rice layered with boiled eggs and traditional biryani spices.', price: 249, image: `${F}/FOOD_CATALOG/IMAGES/CMS/2025/7/18/b73f4a71-616a-4d44-a1bd-a6a3c1249ac5_73fc34c3-c30b-46e1-a1b2-bb133e05ab80.jpeg`, category: 'Biryani' },
      { name: 'Mutton Seekh Kebab', description: 'Minced mutton mixed with herbs and spices, shaped on skewers and grilled over charcoal.', price: 269, image: `${F}/FOOD_CATALOG/IMAGES/CMS/2024/8/2/afad53f6-07f2-427f-98ee-58d729624ba3_24d5bfea-8e64-4e00-bc0c-c2d9dff50d59.jpg`, category: 'Starters' },
      { name: 'Chicken Shawarma', description: 'Juicy chicken strips wrapped in soft rumali roti with garlic sauce and pickled vegetables.', price: 149, image: `${F}/FOOD_CATALOG/IMAGES/CMS/2025/8/16/8b4ee059-b6a3-4f74-9c00-fefe5dfa9a53_819e97d9-e90e-4455-9152-8804df54a0c3.jpg`, category: 'Rolls' },
      { name: 'Butter Chicken', description: 'Tandoori chicken in creamy tomato-butter gravy.', price: 299, image: `${F}/beca89890bfc1978a20f6c774ba6051a`, category: 'Main Course' },
      { name: 'Garlic Naan', description: 'Soft leavened bread topped with garlic and butter.', price: 59, image: `${F}/FOOD_CATALOG/IMAGES/CMS/2024/9/5/dfafb0a6-8b48-4621-ba6a-de21404d6a1c_236ebdc6-9aa1-4a4e-8ce7-0a723fa1be9c.JPG`, category: 'Breads' },
      { name: 'Gulab Jamun', description: 'Soft juicy gulab jamun soaked in sweet sugar syrup.', price: 49, image: `${F}/l3htbd7pidp14iqg5p6q`, category: 'Desserts' },
      { name: 'Masala Lemonade', description: 'Refreshing lemonade with a twist of Indian masala spices.', price: 59, image: `${F}/FOOD_CATALOG/IMAGES/CMS/2025/12/30/8b2167de-91e0-4a01-b54b-aed70e25979b_66ed13b8-3952-48ad-bfdc-688c1f77566b.jpg`, category: 'Beverages' },
    ]
  },
  {
    name: 'Udupi 2 Mumbai',
    description: 'Pure vegetarian South Indian restaurant serving authentic dosas, idlis, uttapams, and continental dishes with a homely touch.',
    image: `${S}/RX_THUMBNAIL/IMAGES/VENDOR/2025/5/14/b44eefb1-4f25-4b24-81f9-69a8a163cd15_1096144.jpg`,
    cuisine: 'South Indian',
    address: 'Shop No. 6, Neelkanth Corporate IT Park, Kirol Village, Vidyavihar West, Mumbai',
    phone: '+919876543210',
    rating: 4.2,
    deliveryTime: 25,
    dishes: [
      { name: 'Masala Dosa', description: 'Crispy golden crepe made from rice and lentil batter, stuffed with spiced potato filling, served with sambar and chutneys.', price: 170, image: `${F}/1efa567f9198447bb9cdd27b577fd02e`, category: 'Dosa' },
      { name: 'Ghee Roast Masala Dosa', description: 'Dosa cooked in generous ghee with spiced potato masala filling.', price: 190, image: `${F}/FOOD_CATALOG/IMAGES/CMS/2025/8/29/f0700ef4-7c44-4d4e-a521-c61036f90ec1_44aaeb75-fc00-4cb5-a2b6-f86eaa523d73.jpg_compressed`, category: 'Dosa' },
      { name: 'Idli Sambar', description: 'Soft steamed rice cakes served with piping hot sambar and coconut chutney.', price: 100, image: `${F}/5a86293f7233cdcd4f5dd541412edd50`, category: 'South Indian' },
      { name: 'Pav Bhaji', description: 'Spiced mashed vegetable curry served with buttered bread rolls, a Mumbai classic.', price: 160, image: `${F}/FOOD_CATALOG/IMAGES/CMS/2024/7/30/806aa3e4-f8f1-4cc7-9aa9-58ed6aa0c9c9_07ff3c41-492b-49f1-8208-eed014591e66.png_compressed`, category: 'Street Food' },
      { name: 'Chole Bhature', description: 'Fluffy deep-fried bread served with spicy chickpea curry.', price: 159, image: `${F}/FOOD_CATALOG/IMAGES/CMS/2024/3/9/cf4996e5-09ad-4aba-91bc-254e70f3a114_989c0d8e-6c30-424e-9a99-9d6a33cc177b`, category: 'North Indian' },
      { name: 'Paneer Butter Masala', description: 'Cottage cheese cubes in a rich, creamy tomato-based gravy.', price: 210, image: `${F}/FOOD_CATALOG/IMAGES/CMS/2024/3/21/c277a81e-4ff8-4453-b246-331cffb910d8_82772594-a952-4395-b88c-b1c224193b63.jpg`, category: 'Main Course' },
      { name: 'Veg Hakka Noodles', description: 'Stir-fried noodles tossed with vegetables and Indo-Chinese sauces.', price: 150, image: `${F}/aidrmxrd471pchqd8dai`, category: 'Chinese' },
      { name: 'Samosa', description: 'Crispy pastry filled with spiced potatoes and peas, deep-fried golden.', price: 40, image: `${F}/FOOD_CATALOG/IMAGES/CMS/2025/6/6/4eef512a-d33d-42d8-ad79-f88028706fc6_82a3d27e-a1e0-4030-b77a-1e16723fc381.JPG_compressed`, category: 'Snacks' },
      { name: 'Filter Coffee', description: 'Authentic South Indian filter coffee brewed with chicory, served frothy in a steel tumbler.', price: 50, image: `${F}/FOOD_CATALOG/IMAGES/CMS/2025/9/25/e1cdeb40-dbd9-4b9f-b1aa-02a7063645d5_71587193-922e-4757-a670-da517427d442.png`, category: 'Beverages' },
      { name: 'Gulab Jamun', description: 'Warm spongy dumplings drenched in fragrant sugar syrup.', price: 60, image: `${F}/FOOD_CATALOG/IMAGES/CMS/2024/3/11/6a246a60-3672-422c-a221-cad2ab98f146_3d351912-5919-4bc5-904c-f06af2f71bc1.png_compressed`, category: 'Desserts' },
    ]
  },
];

async function seedSwiggyData() {
  try {
    console.log('🌱 Starting Swiggy restaurant seeding...');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('⚠️  This script ONLY ADDS new data. Existing data will NOT be removed.\n');

    await mongoose.connect(MONGODB_URI);
    console.log('✅ MongoDB connected\n');

    let restaurantsCreated = 0;
    let restaurantsSkipped = 0;
    let dishesCreated = 0;
    let dishesSkipped = 0;

    for (const restData of restaurants) {
      const existing = await Restaurant.findOne({ name: restData.name });
      if (existing) {
        console.log(`⏭️  Restaurant already exists: ${restData.name}`);
        restaurantsSkipped++;

        for (const dishData of restData.dishes) {
          const existingDish = await Dish.findOne({ name: dishData.name, restaurant: existing._id });
          if (existingDish) {
            console.log(`   ⏭️  Dish already exists: ${dishData.name}`);
            dishesSkipped++;
          } else {
            const dish = new Dish({
              name: dishData.name,
              description: dishData.description,
              price: dishData.price,
              image: dishData.image,
              category: dishData.category,
              restaurant: existing._id,
              isAvailable: true,
            });
            await dish.save();
            console.log(`   ✅ Created dish: ${dishData.name}`);
            dishesCreated++;
          }
        }
        continue;
      }

      const restaurant = new Restaurant({
        name: restData.name,
        description: restData.description,
        image: restData.image,
        cuisine: restData.cuisine,
        address: restData.address,
        phone: restData.phone,
        rating: restData.rating,
        deliveryTime: restData.deliveryTime,
        isActive: true,
      });
      const savedRestaurant = await restaurant.save();
      console.log(`✅ Created restaurant: ${restData.name}`);
      restaurantsCreated++;

      for (const dishData of restData.dishes) {
        const dish = new Dish({
          name: dishData.name,
          description: dishData.description,
          price: dishData.price,
          image: dishData.image,
          category: dishData.category,
          restaurant: savedRestaurant._id,
          isAvailable: true,
        });
        await dish.save();
        console.log(`   ✅ Created dish: ${dishData.name}`);
        dishesCreated++;
      }
    }

    console.log('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('📊 Seeding Summary:');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log(`🍽️  Restaurants: ${restaurantsCreated} created, ${restaurantsSkipped} skipped`);
    console.log(`🍲 Dishes:      ${dishesCreated} created, ${dishesSkipped} skipped`);
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('✅ Seeding completed successfully!');

    process.exit(0);
  } catch (error) {
    console.error('\n❌ Error during seeding:', error);
    process.exit(1);
  }
}

seedSwiggyData();
