import { useState } from "react";
import {
  Box,
  Typography,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Chip,
  FormControl,
  Select,
  MenuItem,
} from "@mui/material";

function Orders({ orders, setOrders }) {
  const [statusFilter, setStatusFilter] = useState("All");

  const handleStatusChange = (id, newStatus) => {
  setOrders((prevOrders) =>
    prevOrders.map((order) =>
      order.id === id
        ? { ...order, status: newStatus }
        : order
    )
  );
};

const filteredOrders = orders.filter((order) => {
  return (
    statusFilter === "All" ||
    order.status === statusFilter
  );
});

  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h5" sx={{ mb: 3 }}>
        Orders Management
      </Typography>

      <FormControl size="small" sx={{ mb: 3, minWidth: 180 }}>
        <Select
    value={statusFilter}
    onChange={(e) => setStatusFilter(e.target.value)}
  >
    <MenuItem value="All">All Orders</MenuItem>
    <MenuItem value="Pending">Pending</MenuItem>
    <MenuItem value="Shipped">Shipped</MenuItem>
    <MenuItem value="Delivered">Delivered</MenuItem>
  </Select>
</FormControl>

      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Order ID</TableCell>
              <TableCell>Customer</TableCell>
              <TableCell>Product</TableCell>
              <TableCell>Amount</TableCell>
              <TableCell>Status</TableCell>
            </TableRow>
          </TableHead>

          <TableBody>
            {filteredOrders.map((order) => (
              <TableRow key={order.id}>
                <TableCell>{order.id}</TableCell>
                <TableCell>{order.customer}</TableCell>
                <TableCell>{order.product}</TableCell>
                <TableCell>₹{order.amount}</TableCell>
               <TableCell>
  <FormControl size="small">
    <Select
      value={order.status}
      onChange={(e) =>
        handleStatusChange(order.id, e.target.value)
      }
    >
      <MenuItem value="Pending">Pending</MenuItem>
      <MenuItem value="Shipped">Shipped</MenuItem>
      <MenuItem value="Delivered">Delivered</MenuItem>
    </Select>
  </FormControl>
</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
    </Box>
  )};


export default Orders;