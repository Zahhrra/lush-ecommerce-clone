# 🌿 LUSH E-Commerce & Admin Dashboard

A full-stack e-commerce web application inspired by **LUSH**, built with **React 19**, **Redux Toolkit**, **Tailwind CSS v4**, **Framer Motion**, and **Firebase**. The platform combines a responsive customer storefront with a role-protected **Admin Dashboard** for managing categories and products.

🔗 **Live Demo:** [https://lush-ecommerce-clone.vercel.app](https://lush-ecommerce-clone.vercel.app)

---

## ✨ Key Features

### 🛍️ Customer Storefront
* **Dynamic Catalog & Subcategory Routing:** Browse products by category and subcategory (`/category/:categorySlug/:subcategorySlug`), view rich product detail pages (`/product/:id`), and navigate smoothly with automatic scroll restoration.
* **Real-Time Search Modal:** Instant product filtering by product name and item type filters (`SearchModal`) synced directly with Firestore catalog data (`siteData/news` & `siteData/itemDetails`).
* **User-Specific Persistent Basket:** Slide-over shopping cart (`Basket`) powered by Redux Toolkit that automatically synchronizes per authenticated user (`basket_<uid>`) while supporting guest sessions, leading into a full checkout flow (`/checkout`).
* **Authentication & Profile Management:** Email/password authentication (`/auth/login`, `/auth/register`) with centralized Firebase session observation (`onAuthStateChanged`), user dashboard (`/me`), and personal details editing (`/me/personal`).
* **Interactive UI & Feedback:** Animated transitions via **Framer Motion**, custom toast notification contexts (`ToastProvider`), and a floating customer support widget (`SupportButton`).

### 🛡️ Admin Dashboard (RBAC & Security)
* **Role-Based Route Protection (`ProtectedRoute`):** Verifies authentication state and checks `role === "admin"` from the Firestore `users` collection before rendering `/admin` routes, preventing unauthorized access or premature redirects during session hydration.
* **Category & Product Management:** Glassmorphic Admin UI (`AdminLayout`) with dedicated views for overviewing inventory (`/admin`), inspecting category items (`/admin/category/:catId`), adding new categories (`/admin/add-category`), and creating products (`/admin/add-product`).
* **Safe Demo Mode via Firestore Security Rules:** Database-level Firebase Security Rules allow recruiters and reviewers to test the full Admin Dashboard and update their own profile name (`/me/personal`) while keeping store catalog data (`siteData`, products, categories) strictly read-only for the demo account.

---

## 🔐 Demo Admin Credentials

Recruiters and reviewers can explore the protected Admin Dashboard using the demo account below:

- **Admin Access:** Sign in via `/auth`(redirects to `/admin`)
* **Email:** `admin@lush.com`
* **Password:** `admin123`

> **Security Note:** Store write and delete operations are restricted for the demo account via Firebase Security Rules to preserve catalog integrity, while personal profile name updates remain enabled.

---

## 🛠️ Tech Stack

* **Core:** React 19, Vite 7
* **Routing:** React Router v7 (`createBrowserRouter`)
* **State Management:** Redux Toolkit (`auth.slice`, `basket.slice`) & React Redux
* **Styling & Animation:** Tailwind CSS v4, Framer Motion, React Icons, Tailwind Scrollbar
* **Backend & Database:** Firebase Authentication, Cloud Firestore
* **Deployment:** Vercel (configured with `vercel.json` SPA rewrites)

---

## 📁 Project Structure

```text
src/
├── components/          # Header, Footer, Basket, SearchModal, SupportButton, ToastContext
│   └── admin/           # AdminToastContext and admin UI components
├── firebase/            # Firebase initialization (firebase.config.js)
├── layouts/             # PublicPage, AdminLayout, LoginRegister
├── pages/               # Home, Products, Detail, Checkout, Profile, Personal, Auth/Login/Register
│   └── admin/           # AdminDashboard, AddProduct, AddCategory, CategoryDetailAdmin
├── router/              # Route definitions (router.jsx) & ProtectedRoute guard
├── store/               # Redux store, auth.slice, basket.slice
└── main.jsx             # AppBootstrapper (centralized auth observer & basket sync)
```