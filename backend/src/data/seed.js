const bcrypt = require('bcryptjs');
const { v4: uuidv4 } = require('uuid');
const path = require('path');
const fs = require('fs');

const DATA_DIR = path.join(__dirname);

const users = [
  {
    id: uuidv4(),
    name: 'Admin User',
    email: 'admin@catering.com',
    password: bcrypt.hashSync('admin123', 10),
    role: 'admin',
    createdAt: new Date().toISOString(),
  },
  {
    id: uuidv4(),
    name: 'Staff Alice',
    email: 'alice@catering.com',
    password: bcrypt.hashSync('staff123', 10),
    role: 'staff',
    createdAt: new Date().toISOString(),
  },
  {
    id: uuidv4(),
    name: 'Staff Bob',
    email: 'bob@catering.com',
    password: bcrypt.hashSync('staff123', 10),
    role: 'staff',
    createdAt: new Date().toISOString(),
  },
  {
    id: uuidv4(),
    name: 'Manager Mike',
    email: 'manager@nexserve.com',
    password: bcrypt.hashSync('manager123', 10),
    role: 'manager',
    createdAt: new Date().toISOString(),
  },
  {
    id: uuidv4(),
    name: 'Waiter Wayne',
    email: 'waiter@nexserve.com',
    password: bcrypt.hashSync('waiter123', 10),
    role: 'waiter',
    createdAt: new Date().toISOString(),
  },
  {
    id: uuidv4(),
    name: 'Chef Charlie',
    email: 'chef@nexserve.com',
    password: bcrypt.hashSync('chef123', 10),
    role: 'chef',
    createdAt: new Date().toISOString(),
  },
];

const menu = [
  { id: uuidv4(), name: 'Paneer Butter Masala', category: 'Main Course', price: 280, available: true },
  { id: uuidv4(), name: 'Dal Makhani', category: 'Main Course', price: 220, available: true },
  { id: uuidv4(), name: 'Veg Biryani', category: 'Rice', price: 250, available: true },
  { id: uuidv4(), name: 'Chicken Biryani', category: 'Rice', price: 320, available: true },
  { id: uuidv4(), name: 'Butter Naan', category: 'Bread', price: 45, available: true },
  { id: uuidv4(), name: 'Garlic Naan', category: 'Bread', price: 55, available: true },
  { id: uuidv4(), name: 'Gulab Jamun', category: 'Dessert', price: 80, available: true },
  { id: uuidv4(), name: 'Raita', category: 'Accompaniment', price: 60, available: true },
  { id: uuidv4(), name: 'Mixed Salad', category: 'Starter', price: 120, available: true },
  { id: uuidv4(), name: 'Chicken Tikka', category: 'Starter', price: 340, available: true },
  { id: uuidv4(), name: 'Veg Soup', category: 'Starter', price: 90, available: true },
  { id: uuidv4(), name: 'Cold Drinks (Pack)', category: 'Beverages', price: 40, available: true },
  { id: uuidv4(), name: 'Fresh Juice', category: 'Beverages', price: 70, available: true },
  { id: uuidv4(), name: 'Pulao', category: 'Rice', price: 200, available: true },
  { id: uuidv4(), name: 'Chole Bhature', category: 'Main Course', price: 180, available: true },
];

const now = new Date();
const statuses = ['new', 'preparing', 'ready', 'delivered', 'billed'];
const channels = ['phone', 'whatsapp', 'email', 'web', 'zomato', 'swiggy', 'offline'];
const customers = [
  { name: 'Rahul Sharma', phone: '9876543210', email: 'rahul.s@example.com' },
  { name: 'Priya Patel', phone: '9123456780', email: 'priya.p@example.com' },
  { name: 'Amit Kumar', phone: '9988776655', email: 'amit.k@example.com' },
  { name: 'Anjali Desai', phone: '9001122334', email: 'anjali.d@example.com' },
  { name: 'Vikram Singh', phone: '9445566778', email: 'vikram.s@example.com' },
];

function makeOrder(daysAgo, status, channel, customer, itemCount) {
  const date = new Date(now);
  date.setDate(date.getDate() - daysAgo);
  const items = menu.slice(0, itemCount).map(m => ({
    menuItemId: m.id,
    name: m.name,
    qty: Math.floor(Math.random() * 5) + 1,
    price: m.price,
  }));
  const subtotal = items.reduce((s, i) => s + i.qty * i.price, 0);
  const tax = Math.round(subtotal * 0.18);
  const total = subtotal + tax;
  return {
    id: uuidv4(),
    orderNumber: `ORD-${Math.floor(1000 + Math.random() * 9000)}`,
    customerName: customer.name,
    customerPhone: customer.phone,
    customerEmail: customer.email,
    channel,
    status,
    tableNumber: channel === 'offline' ? Math.floor(Math.random() * 20) + 1 : null,
    items,
    subtotal,
    tax,
    total,
    specialInstructions: channel === 'phone' ? 'Spoken via phone — no nuts' : '',
    eventDate: new Date(date.getTime() + 86400000 * 2).toISOString().split('T')[0],
    guestCount: Math.floor(20 + Math.random() * 80),
    createdAt: date.toISOString(),
    updatedAt: date.toISOString(),
    assignedTo: null,
    notes: '',
  };
}

const orders = [];
customers.forEach((c, ci) => {
  channels.forEach((ch, chi) => {
    for (let d = 0; d < 7; d++) {
      const status = statuses[(ci + chi + d) % 5];
      orders.push(makeOrder(d, status, ch, c, (ci + chi + 2) % 5 + 2));
    }
  });
});

const invoices = [];
orders.filter(o => o.status === 'billed').forEach(o => {
  invoices.push({
    id: uuidv4(),
    invoiceNumber: `INV-${Math.floor(10000 + Math.random() * 90000)}`,
    orderId: o.id,
    customerName: o.customerName,
    customerEmail: o.customerEmail,
    items: o.items,
    subtotal: o.subtotal,
    tax: o.tax,
    total: o.total,
    status: 'sent',
    zohoInvoiceId: `ZHO-${Math.floor(100000 + Math.random() * 900000)}`,
    dueDate: new Date(Date.now() + 86400000 * 15).toISOString().split('T')[0],
    createdAt: o.updatedAt,
  });
});

fs.writeFileSync(path.join(DATA_DIR, 'users.json'), JSON.stringify(users, null, 2));
fs.writeFileSync(path.join(DATA_DIR, 'menu.json'), JSON.stringify(menu, null, 2));
fs.writeFileSync(path.join(DATA_DIR, 'orders.json'), JSON.stringify(orders, null, 2));
fs.writeFileSync(path.join(DATA_DIR, 'invoices.json'), JSON.stringify(invoices, null, 2));

console.log(`✅ Seed complete:`);
console.log(`   ${users.length} users`);
console.log(`   ${menu.length} menu items`);
console.log(`   ${orders.length} orders`);
console.log(`   ${invoices.length} invoices`);
