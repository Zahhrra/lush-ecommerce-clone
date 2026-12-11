import React from "react";
import { createBrowserRouter, createRoutesFromElements, Route } from "react-router";
import PublicPage from "../layouts/PublicPage";
import Auth from "../pages/Auth";
import Login from "../pages/Login";
import Register from "../pages/Register";
import Home from "../pages/Home";
import Products from "../pages/Products";
import Detail from "../pages/Detail";
import Checkout from "../pages/Checkout";
import LoginRegister from "../layouts/LoginRegister";
import Profile from "../pages/Profile";
import Personal from "../pages/Personal";

import AdminLayout from "../layouts/AdminLayout";
import AdminDashboard from "../pages/admin/AdminDashboard";
import AddProduct from "../pages/admin/AddProduct";
import AddCategory from "../pages/admin/AddCategory";
import CategoryDetailAdmin from "../pages/admin/CategoryDetailAdmin";
import ProtectedRoute from "./ProtectedRoute";

export const router = createBrowserRouter(
    createRoutesFromElements(
        <>
            <Route path="/" element={<PublicPage />}>
                <Route index element={<Home />} />
                <Route path="/category/:categorySlug" element={<Products />} />
                <Route path="/category/:categorySlug/:subcategorySlug" element={<Products />} />
                <Route path="/product/:id" element={<Detail />} />
                <Route path="/checkout" element={<Checkout />} />
                <Route path="/me" element={<Profile />} />
                <Route path="/me/personal" element={<Personal />} />
            </Route>

            <Route element={<LoginRegister />}>
                <Route path="/auth" element={<Auth />} />
                <Route path="/auth/login" element={<Login />} />
                <Route path="/auth/register" element={<Register />} />
            </Route>

            <Route path="/admin" element={<ProtectedRoute>
                <AdminLayout />
            </ProtectedRoute>}>
                <Route index element={<AdminDashboard />} />
                <Route path="category/:catId" element={<CategoryDetailAdmin />} />
                <Route path="add-product" element={<AddProduct />} />
                <Route path="add-category" element={<AddCategory />} />
            </Route>
        </>
    )
);