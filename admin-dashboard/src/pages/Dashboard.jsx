
import { Box, Toolbar, Typography } from '@mui/material';

import StatsCard from '../components/StatsCard';
import RecentOrders from '../components/RecentOrders';

import {
  AttachMoney,
  ShoppingCart,
  Inventory,
  People
} from '@mui/icons-material';

function Dashboard({ customerCount, productCount,orderCount, totalRevenue, orders }) {

  return (

    <Box component="main" sx={{ flexGrow: 1, p: 3 }}>

      <Toolbar />

      <Typography variant="h4" fontWeight="bold">
        Welcome to Admin Dashboard
      </Typography>

      <Typography sx={{ mt: 2, color: 'text.secondary' }}>
        Manage your products, orders and customers here.
      </Typography>

       <RecentOrders orders={orders} />

      

      {/* Stats Cards */}
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: 'repeat(2, 1fr)',
          gap: 3,
          mt: 4
        }}
      >
       

        <StatsCard
  title="Total Revenue"
  value={`₹${totalRevenue.toLocaleString("en-IN")}`}
/>

       <StatsCard
  title="Total Orders"
  value={orderCount}
/>
        <StatsCard
  title="Products"
  value={productCount}
/>

        <StatsCard
  title="Customers"
  value={customerCount}
/>
<StatsCard
  title="Total Orders"
  value={orderCount}
/>




      </Box>

 

    </Box>
    

  );
}

export default Dashboard;
