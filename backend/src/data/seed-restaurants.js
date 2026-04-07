const { v4: uuidv4 } = require('uuid');
const fs = require('fs');
const path = require('path');

const DATA_DIR = path.join(__dirname);

const buildMenu = (items) =>
  items.map((name, i) => ({
    id: uuidv4(),
    name,
    category: inferCategory(name),
    price: inferPrice(name),
    available: true,
    description: '',
  }));

function inferCategory(name) {
  const n = name.toLowerCase();
  if (n.includes('biryani') || n.includes('rice') || n.includes('pulao')) return 'Rice & Biryani';
  if (n.includes('naan') || n.includes('roti') || n.includes('kulcha') || n.includes('bread') || n.includes('pita')) return 'Breads';
  if (n.includes('shawarma') || n.includes('doner') || n.includes('wrap') || n.includes('roll') || n.includes('burger')) return 'Wraps & Rolls';
  if (n.includes('kebab') || n.includes('tikka') || n.includes('seekh') || n.includes('tandoori') || n.includes('lollipop') || n.includes('grill') || n.includes('falafel')) return 'Starters & Grills';
  if (n.includes('hummus') || n.includes('fries') || n.includes('nugget') || n.includes('platter') || n.includes('salad')) return 'Sides & Platters';
  if (n.includes('paneer') || n.includes('veg') || n.includes('dal') || n.includes('handi') && !n.includes('chicken') && !n.includes('mutton')) return 'Vegetarian';
  if (n.includes('chicken')) return 'Chicken';
  if (n.includes('mutton') || n.includes('rogan')) return 'Mutton';
  if (n.includes('fish') || n.includes('prawn')) return 'Seafood';
  if (n.includes('egg')) return 'Egg';
  if (n.includes('pasta') || n.includes('pizza')) return 'Continental';
  if (n.includes('coffee') || n.includes('juice') || n.includes('lassi') || n.includes('mocktail') || n.includes('drink') || n.includes('cold drink')) return 'Beverages';
  if (n.includes('dessert') || n.includes('ice cream') || n.includes('gulab') || n.includes('sweet')) return 'Desserts';
  return 'Main Course';
}

function inferPrice(name) {
  const n = name.toLowerCase();
  if (n.includes('mutton') || n.includes('prawn')) return Math.floor(280 + Math.random() * 120);
  if (n.includes('fish')) return Math.floor(220 + Math.random() * 80);
  if (n.includes('chicken biryani') || n.includes('mutton biryani')) return Math.floor(200 + Math.random() * 80);
  if (n.includes('biryani')) return Math.floor(160 + Math.random() * 80);
  if (n.includes('chicken')) return Math.floor(180 + Math.random() * 100);
  if (n.includes('shawarma') || n.includes('roll') || n.includes('wrap') || n.includes('doner')) return Math.floor(100 + Math.random() * 80);
  if (n.includes('burger')) return Math.floor(120 + Math.random() * 80);
  if (n.includes('paneer') || n.includes('veg handi')) return Math.floor(160 + Math.random() * 80);
  if (n.includes('naan') || n.includes('roti') || n.includes('kulcha')) return Math.floor(30 + Math.random() * 40);
  if (n.includes('dal')) return Math.floor(100 + Math.random() * 60);
  if (n.includes('fries') || n.includes('pita')) return Math.floor(60 + Math.random() * 60);
  if (n.includes('coffee') || n.includes('juice') || n.includes('lassi') || n.includes('mocktail')) return Math.floor(80 + Math.random() * 60);
  if (n.includes('dessert') || n.includes('ice cream')) return Math.floor(80 + Math.random() * 80);
  return Math.floor(120 + Math.random() * 100);
}

const restaurants = [
  {
    id: uuidv4(),
    slug: 'arabian-taj',
    name: 'Arabian Taj',
    phone: '+91 78692 62626',
    email: 'info@arabiantajnagpur.com',
    location: 'Indora Square, Buddha Nagar, Nagpur, Maharashtra 440017',
    website: 'https://www.zomato.com/nagpur/arabian-taj',
    cuisine: ['Mughlai', 'North Indian', 'Seafood'],
    rating: 4.2,
    priceRange: '₹₹',
    openHours: '11:00 AM – 11:00 PM',
    description: 'Authentic Mughlai and Saoji flavours from the heart of Nagpur. Famous for their Chicken Saoji and aromatic biryanis.',
    isActive: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    menu: buildMenu([
      'Chicken Biryani', 'Mutton Biryani', 'Chicken Tikka', 'Chicken Lollipop',
      'Butter Chicken', 'Chicken Handi', 'Chicken Mughlai', 'Chicken Saoji',
      'Chicken Kolhapuri', 'Mutton Masala', 'Mutton Rara', 'Fish Curry',
      'Prawns Masala', 'Paneer Butter Masala', 'Veg Biryani', 'Dal Tadka',
      'Egg Curry', 'Butter Naan', 'Garlic Naan', 'Tandoori Roti',
    ]),
  },
  {
    id: uuidv4(),
    slug: 'babbus-galaxy',
    name: "Babbu's Galaxy Restaurant",
    phone: '+91 93732 00000',
    email: 'contact@babbusgalaxy.com',
    location: 'Raj Nagar, Nagpur, Maharashtra',
    website: 'https://www.zomato.com/nagpur/babbus-galaxy',
    cuisine: ['North Indian', 'Mughlai', 'Biryani'],
    rating: 4.0,
    priceRange: '₹₹',
    openHours: '12:00 PM – 11:30 PM',
    description: 'A family favourite in Raj Nagar. Known for rich Mughlai gravies and tender kebabs at honest prices.',
    isActive: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    menu: buildMenu([
      'Chicken Masala', 'Chicken Rara', 'Chicken Bhuna', 'Chicken Korma',
      'Chicken Tikka Masala', 'Chicken Handi', 'Mutton Masala', 'Mutton Rara',
      'Chicken Biryani', 'Mutton Biryani', 'Egg Biryani', 'Chicken Tikka',
      'Seekh Kebab', 'Chilli Chicken', 'Paneer Butter Masala', 'Veg Handi',
      'Dal Fry', 'Butter Naan', 'Tandoori Roti', 'Kulcha',
    ]),
  },
  {
    id: uuidv4(),
    slug: 'tipsy-turk',
    name: 'Tipsy Turk',
    phone: '+91 88888 83910',
    email: 'info@tipsyturk.com',
    location: 'Mount Road Extension, Sadar, Nagpur, Maharashtra 440001',
    website: 'http://www.tipsyturk.com',
    cuisine: ['Turkish', 'Mediterranean', 'Continental', 'North Indian'],
    rating: 4.4,
    priceRange: '₹₹₹',
    openHours: '11:00 AM – 12:00 AM',
    description: 'Nagpur\'s go-to spot for authentic Turkish shawarmas, doner kebabs and Mediterranean platters in a vibrant ambiance.',
    isActive: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    menu: buildMenu([
      'Chicken Shawarma', 'Mutton Shawarma', 'Chicken Doner', 'Turkish Kebabs',
      'Grilled Chicken', 'Chicken Platter', 'Hummus & Pita', 'Falafel',
      'Chicken Tikka', 'Butter Chicken', 'Chicken Biryani', 'Mutton Biryani',
      'Paneer Tikka', 'Veg Platter', 'Pasta', 'Pizza',
      'Fries', 'Mocktails', 'Cold Coffee', 'Desserts',
    ]),
  },
  {
    id: uuidv4(),
    slug: 'ashoka-restaurant',
    name: 'Ashoka Restaurant',
    phone: '+91 72760 89911',
    email: 'info@ashokanagpur.com',
    location: 'Mount Road, Sadar, Nagpur, Maharashtra 440001',
    website: 'https://www.zomato.com/nagpur/ashoka-restaurant',
    cuisine: ['North Indian', 'Mughlai', 'Kolhapuri', 'Seafood'],
    rating: 4.1,
    priceRange: '₹₹',
    openHours: '11:00 AM – 11:00 PM',
    description: 'A stalwart on Mount Road serving authentic North Indian and Kolhapuri delicacies. The Mutton Rogan Josh is legendary.',
    isActive: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    menu: buildMenu([
      'Chicken Biryani', 'Mutton Biryani', 'Chicken Masala', 'Chicken Handi',
      'Chicken Mughlai', 'Chicken Kolhapuri', 'Chicken Tikka', 'Seekh Kebab',
      'Mutton Masala', 'Mutton Rogan Josh', 'Mutton Rara', 'Fish Fry',
      'Prawns Curry', 'Paneer Butter Masala', 'Veg Kolhapuri', 'Dal Tadka',
      'Jeera Rice', 'Butter Naan', 'Garlic Naan', 'Roti',
    ]),
  },
  {
    id: uuidv4(),
    slug: 'lazeez-e-shawarma',
    name: 'Lazeez e Shawarma',
    phone: '+91 97429 55350',
    email: 'contact@lazeezshawarma.com',
    location: 'Manish Nagar, Nagpur, Maharashtra 440015',
    website: 'https://www.zomato.com/nagpur',
    cuisine: ['Shawarma', 'Lebanese', 'Fast Food'],
    rating: 4.3,
    priceRange: '₹',
    openHours: '12:00 PM – 11:00 PM',
    description: 'Quick, flavourful shawarmas and Middle-Eastern street food. Perfect for a fast lunch or late-night craving in Manish Nagar.',
    isActive: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    menu: buildMenu([
      'Chicken Shawarma', 'Mutton Shawarma', 'Chicken Roll', 'Egg Roll',
      'Chicken Burger', 'Zinger Burger', 'Fries', 'Chicken Nuggets',
      'Chicken Tikka Roll', 'Paneer Roll', 'Falafel Wrap', 'Hummus',
      'Pita Bread', 'Chicken Platter', 'Veg Platter', 'Cold Drinks',
      'Lassi', 'Cold Coffee', 'Desserts', 'Ice Cream',
    ]),
  },
];

fs.writeFileSync(path.join(DATA_DIR, 'restaurants.json'), JSON.stringify(restaurants, null, 2));

const totalMenu = restaurants.reduce((s, r) => s + r.menu.length, 0);
console.log(`✅ Restaurant seed complete:`);
console.log(`   ${restaurants.length} restaurants`);
console.log(`   ${totalMenu} menu items total`);
restaurants.forEach(r => console.log(`   • ${r.name} (${r.menu.length} items)`));
