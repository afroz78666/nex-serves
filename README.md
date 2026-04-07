<div align="center">
  <h1>🍽️ Nex Serve</h1>
  <p><strong>AI-Powered Centralized Order Management System</strong></p>
  <p><i>One platform to control every order, every channel, in real-time.</i></p>
</div>

---

## 🚀 Problem We Solve

Restaurants today struggle with **fragmented order systems** — orders coming from Zomato, Swiggy, WhatsApp, phone calls, and walk-ins are scattered across platforms.

👉 This leads to:

* Missed or delayed orders
* Operational chaos in kitchens
* Poor customer experience
* No single source of truth

---

## 💡 Our Solution

**Nex Serve** unifies all order sources into one intelligent system with **real-time tracking, role-based dashboards, and AI-ready architecture**.

It transforms messy operations into a **structured, automated workflow**.

---

## 🌟 Core Features

### 🔄 Unified Order Pipeline

Track every order with a clean workflow:
`New → Preparing → Ready → Delivered → Billed`

---

### 👥 Role-Based Dashboards (RBAC)

* **Admin / Manager**

  * Full analytics, control panel, system monitoring
* **Waiter (POS)**

  * Fast offline order entry for dine-in customers
* **Chef (KDS)**

  * Focused kitchen view showing only actionable items

---

### 🔌 Multi-Channel Order Integration

* 🌐 Website Orders
* 💬 WhatsApp Orders
* 📞 Phone Orders
* 🍔 Zomato (Webhook Simulation)
* 🛵 Swiggy (Webhook Simulation)
* 🪑 Offline Dine-In

---

### ⚡ Real-Time Sync (WebSockets)

* Instant updates across all dashboards
* Zero delay between kitchen, waiter, and manager

---

### 📊 Smart Analytics & Billing

* Auto-generated invoices (Zoho-style mock system)
* Customer insights & trends
* Performance dashboards

---

## 🛠️ Tech Stack

### 🎨 Frontend

* React 18 (Vite)
* React Router DOM v6
* Vanilla CSS (modern UI + animations)
* Recharts (data visualization)

### ⚙️ Backend

* Node.js + Express
* WebSockets (`ws`)
* JSON-based storage (lightweight & fast)
* JWT Authentication + bcrypt

---

## 🧠 System Architecture (Simple View)

```
Multiple Channels → Backend API → WebSocket Server → Role-Based Dashboards
```

---

## 🚀 Getting Started

### 1️⃣ Clone Repository

```bash
git clone https://github.com/afroz78666/librarymanagementsystem.git
cd librarymanagementsystem
```

---

### 2️⃣ Backend Setup

```bash
cd backend
npm install
npm run seed
npm start
```

---

### 3️⃣ Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

---

### 4️⃣ Run App

Open:
👉 http://localhost:5173

---

## 🔐 Demo Credentials

| Role    | Email                                               | Password   |
| ------- | --------------------------------------------------- | ---------- |
| Manager | [manager@nexserve.com](mailto:manager@nexserve.com) | manager123 |
| Waiter  | [waiter@nexserve.com](mailto:waiter@nexserve.com)   | waiter123  |
| Chef    | [chef@nexserve.com](mailto:chef@nexserve.com)       | chef123    |
| Admin   | [admin@catering.com](mailto:admin@catering.com)     | admin123   |

---

## 🏗️ Project Structure

```
📦 nex-serve
 ┣ 📂 backend
 ┃ ┣ 📂 src
 ┃ ┃ ┣ 📂 data
 ┃ ┃ ┣ 📂 routes
 ┃ ┃ ┗ 📜 index.js
 ┣ 📂 frontend
 ┃ ┣ 📂 src
 ┃ ┃ ┣ 📂 components
 ┃ ┃ ┣ 📂 pages
 ┃ ┃ ┣ 📜 App.jsx
 ┃ ┃ ┗ 📜 index.css
```

---

## 🔒 Data & Security Principles

* Every order is tied to a **real customer identity**
* No anonymous or company-level placeholders
* Offline orders require:

  * Table Number
  * Customer Name
* Designed for **accountability & traceability**

---

## 🚀 Future Improvements (Don’t skip this section)

* PostgreSQL / MongoDB integration
* AI-based demand prediction
* Voice-based ordering system
* Live delivery tracking
* Payment gateway integration

---

## 🤝 Contributing

Pull requests are welcome. For major changes, open an issue first.

---

## ⭐ Support

If this project helped you or impressed you:

👉 Give it a **star**
👉 Share it
👉 Build on top of it

---

## 🧠 Final Note

This is not just a project — it’s a **scalable product foundation** for modern restaurant automation.

---
