# 💰 Finance Dashboard (React + Tailwind CSS)

A modern, responsive **Finance Dashboard** built using **React (JSX)** and **Tailwind CSS v4**. This project is fully client-side, uses **localStorage for persistence**, and includes rich UI features like charts, filtering, role-based access, and dark mode.

---

## 🚀 Features

### 📊 Overview

* Total Balance, Income, and Expense summary cards
* Monthly trend (line chart)
* Category-wise spending (doughnut chart)

### 📁 Transactions

* Add / Edit / Delete transactions (Admin only)
* Search by description
* Filter by type (Income / Expense)
* Filter by category
* Sort by date or amount

### 🔐 Role-Based UI

* **Admin**: Full control (CRUD operations)
* **Viewer**: Read-only access
* Toggle role from sidebar

### 📈 Insights

* Top spending category
* Month-on-month comparison
* Savings rate
* Visual spending breakdown

### 💾 Persistence

* Data stored in **localStorage**
* Survives page refresh

### 🎁 Bonus Features

* 🌙 Dark / Light mode toggle
* 📤 Export transactions as CSV
* 📱 Fully responsive (mobile + desktop)
* 🔔 Toast notifications

---

## 🖼️ Screenshots

> Replace the image paths with your actual screenshots before submission.

### 🏠 Dashboard Overview

![Dashboard](./public/dashboard.png)

### 📋 Transactions Page

![Transactions](./public/transactions.png)

### ➕ Add Transaction Modal

![Insights](./public/insights.png)

---

## 🛠️ Tech Stack

* **Frontend:** React (JSX)
* **Styling:** Tailwind CSS v4
* **Charts:** Chart.js (via CDN)
* **State Management:** React Hooks
* **Storage:** localStorage

---

## 📦 Project Setup

### 1️⃣ Create Project

```bash
npm create vite@latest
cd your-project-name
npm install
```

### 2️⃣ Install Tailwind CSS

```bash
npm install -D tailwindcss postcss autoprefixer
npx tailwindcss init -p
```

### 3️⃣ Configure Tailwind

**tailwind.config.js**

```js
/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx,ts,tsx}"],
  theme: { extend: {} },
  plugins: [],
}
```

**src/index.css**

```css
@tailwind base;
@tailwind components;
@tailwind utilities;
```

---

## 📁 Folder Structure

```
src/
 ├── App.jsx
 ├── main.jsx
 ├── index.css
```

---

## ▶️ Run the Project

```bash
npm run dev
```

Then open:

```
http://localhost:5173
```

---

## 🧠 Key Concepts Used

* Component-based architecture
* React Hooks (useState, useEffect, useMemo, useCallback)
* Conditional rendering (role-based UI)
* Data persistence using localStorage
* Responsive design with Tailwind

---

## ⚠️ Common Issues & Fixes

### ❌ Tailwind not working

✔ Ensure:

* `index.css` has Tailwind directives
* `tailwind.config.js` content paths are correct
* Dev server restarted

### ❌ Sidebar not visible

✔ Check responsive classes like `md:flex`

### ❌ Input losing focus while typing

✔ Ensure components like `Modal`, `NavLink`, `Field` are **not defined inside App**

---

## 📤 Submission Guide

* Upload project to **GitHub**
* Add screenshots in `/screenshots` folder
* Deploy using **Vercel / Netlify / GitHub Pages**

---

## 🔮 Future Improvements

* Backend integration (Node.js + MongoDB)
* Authentication system
* Real-time sync
* Budget planning feature


---

## ⭐ If you like this project

Give it a star ⭐ on GitHub!
