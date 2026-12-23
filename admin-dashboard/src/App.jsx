
import { Box} from '@mui/material';
import { useState, useEffect } from "react";



import {
  BrowserRouter,
  Routes,
  Route
} from 'react-router-dom';

import Sidebar from './components/Sidebar';
import Navbar from './components/Navbar';
import Orders from "./pages/Orders";
import Dashboard from './pages/Dashboard';
import Products from './pages/Products';
import Customers from "./pages/Customers";
import useLocalStorage from "./hooks/useLocalStorage";



function App() {
  const [customers, setCustomers] = useState(() => {
  const savedCustomers = localStorage.getItem("customers");

  return savedCustomers
    ? JSON.parse(savedCustomers)
    : [
        {
          id: 1,
          name: "Rahul Sharma",
          email: "rahul@gmail.com",
          phone: "9876543210",
          orders: 5
        },
        {
          id: 2,
          name: "Priya Singh",
          email: "priya@gmail.com",
          phone: "9876543211",
          orders: 3
        },
        {
          id: 3,
          name: "Aman Verma",
          email: "aman@gmail.com",
          phone: "9876543212",
          orders: 8
        }
      ];
});

useEffect(() => {
  localStorage.setItem(
    "customers",
    JSON.stringify(customers)
  );
}, [customers]);

  const [orders,setOrders] = useLocalStorage("orders", [
    // Apne Orders.jsx ke original order objects
        {
      id: 101,
      customer: "Rahul",
      product: "Laptop",
      amount: 45000,
      status: "Pending",
    },
    {
      id: 102,
      customer: "Aman",
      product: "Headphones",
      amount: 2500,
      status: "Delivered",
    },
    {
      id: 103,
      customer: "Priya",
      product: "Smart Watch",
      amount: 5000,
      status: "Shipped",
    },
  ]);

//   useEffect(() => {
//   // orders ko JSON string banakar localStorage mein save karo
//   localStorage.setItem("orders",JSON.stringify(orders));
// }, [orders]);
  


  

const [products, setProducts] = useState(() => {
  const savedProducts = localStorage.getItem("products");

  return savedProducts
    ? JSON.parse(savedProducts)
    : [
        // Yahan apne existing initial products rakhna
        {
      id: 1,
      name: 'Laptop',
      category: 'Electronics',
      price: '₹55,000',
      stock: 25
    },
    {
      id: 2,
      name: 'Headphones',
      category: 'Accessories',
      price: '₹2,500',
      stock: 10
    },
    {
      id: 3,
      name: 'Smartphone',
      category: 'Electronics',
      price: '₹25,000',
      stock: 0
    },
    {
      id: 4,
      name: 'Smart Watch',
      category: 'Wearables',
      price: '₹5,000',
      stock: 15
    }
    
  

      ];
});

useEffect(() => {
  // products ko localStorage mein save karna hai
  localStorage.setItem("products", JSON.stringify(products));
}, [products]);


 
   const totalRevenue = orders.reduce(
  (sum, order) => sum + order.amount,
  0
);

  

  

  


  return (

    <BrowserRouter>

      <Box sx={{ display: 'flex' }}>

        <Navbar />

        <Sidebar />

        <Routes>
<Route
  path="/"
  element={
    <Dashboard
      customerCount={customers.length}
      productCount={products.length}
      orderCount={orders.length}
      totalRevenue={totalRevenue}
      orders={orders}
    />
  }
/>

          

         <Route
  path="/products"
  element={
    <Products
      products={products}
      setProducts={setProducts}
    />
  }
/>
          <Route
  path="/orders"
  element={
    <Orders
      orders={orders}
      setOrders={setOrders}
    />
  }
/>
          
          <Route
  path="/customers"
  element={
    <Customers
      customers={customers}
      setCustomers={setCustomers}
    />
  }
/>

        </Routes>

      </Box>

    </BrowserRouter>

  );
}

export default App;
