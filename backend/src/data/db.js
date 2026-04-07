const fs = require('fs');
const path = require('path');
const bcrypt = require('bcryptjs');

const DATA_DIR = path.join(__dirname);
const FILES = {
  users: path.join(DATA_DIR, 'users.json'),
  orders: path.join(DATA_DIR, 'orders.json'),
  menu: path.join(DATA_DIR, 'menu.json'),
  invoices: path.join(DATA_DIR, 'invoices.json'),
  restaurants: path.join(DATA_DIR, 'restaurants.json'),
};

function read(file) {
  if (!fs.existsSync(file)) return [];
  try { return JSON.parse(fs.readFileSync(file, 'utf8')); } catch { return []; }
}
function write(file, data) {
  fs.writeFileSync(file, JSON.stringify(data, null, 2));
}

const db = {
  // Users
  getUsers: () => read(FILES.users),
  getUserById: (id) => read(FILES.users).find(u => u.id === id),
  getUserByEmail: (email) => read(FILES.users).find(u => u.email === email),
  createUser: (user) => {
    const users = read(FILES.users);
    users.push(user);
    write(FILES.users, users);
    return user;
  },
  updateUser: (id, updates) => {
    const users = read(FILES.users);
    const idx = users.findIndex(u => u.id === id);
    if (idx === -1) return null;
    users[idx] = { ...users[idx], ...updates };
    write(FILES.users, users);
    return users[idx];
  },

  // Orders
  getOrders: () => read(FILES.orders),
  getOrderById: (id) => read(FILES.orders).find(o => o.id === id),
  getOrdersByCustomer: (phone) => read(FILES.orders).filter(o => o.customerPhone === phone),
  createOrder: (order) => {
    const orders = read(FILES.orders);
    orders.push(order);
    write(FILES.orders, orders);
    return order;
  },
  updateOrder: (id, updates) => {
    const orders = read(FILES.orders);
    const idx = orders.findIndex(o => o.id === id);
    if (idx === -1) return null;
    orders[idx] = { ...orders[idx], ...updates, updatedAt: new Date().toISOString() };
    write(FILES.orders, orders);
    return orders[idx];
  },
  deleteOrder: (id) => {
    const orders = read(FILES.orders).filter(o => o.id !== id);
    write(FILES.orders, orders);
  },

  // Menu
  getMenu: () => read(FILES.menu),
  getMenuItemById: (id) => read(FILES.menu).find(m => m.id === id),
  createMenuItem: (item) => {
    const menu = read(FILES.menu);
    menu.push(item);
    write(FILES.menu, menu);
    return item;
  },
  updateMenuItem: (id, updates) => {
    const menu = read(FILES.menu);
    const idx = menu.findIndex(m => m.id === id);
    if (idx === -1) return null;
    menu[idx] = { ...menu[idx], ...updates };
    write(FILES.menu, menu);
    return menu[idx];
  },

  // Invoices
  getInvoices: () => read(FILES.invoices),
  getInvoiceByOrderId: (orderId) => read(FILES.invoices).find(i => i.orderId === orderId),
  createInvoice: (invoice) => {
    const invoices = read(FILES.invoices);
    invoices.push(invoice);
    write(FILES.invoices, invoices);
    return invoice;
  },
  updateInvoice: (id, updates) => {
    const invoices = read(FILES.invoices);
    const idx = invoices.findIndex(i => i.id === id);
    if (idx === -1) return null;
    invoices[idx] = { ...invoices[idx], ...updates };
    write(FILES.invoices, invoices);
    return invoices[idx];
  },

  // Restaurants
  getRestaurants: () => read(FILES.restaurants),
  getRestaurantById: (id) => read(FILES.restaurants).find(r => r.id === id),
  createRestaurant: (restaurant) => {
    const restaurants = read(FILES.restaurants);
    restaurants.push(restaurant);
    write(FILES.restaurants, restaurants);
    return restaurant;
  },
  updateRestaurant: (id, updates) => {
    const restaurants = read(FILES.restaurants);
    const idx = restaurants.findIndex(r => r.id === id);
    if (idx === -1) return null;
    restaurants[idx] = { ...restaurants[idx], ...updates, updatedAt: new Date().toISOString() };
    write(FILES.restaurants, restaurants);
    return restaurants[idx];
  },
  deleteRestaurant: (id) => {
    const restaurants = read(FILES.restaurants).filter(r => r.id !== id);
    write(FILES.restaurants, restaurants);
  },
};

module.exports = db;
