
import {
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Chip,
  Typography
} from '@mui/material';

function RecentOrders({ orders }) {

  
  ;

  return (
    <>
      <Typography variant="h5" sx={{ mt: 5, mb: 2, fontWeight: 'bold' }}>
        Recent Orders
        
      </Typography>

      <TableContainer component={Paper} elevation={2}>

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
           {orders.slice(0, 5).map((order) => (

              <TableRow key={order.id}>

                <TableCell>{order.id}</TableCell>

                <TableCell>{order.customer}</TableCell>

                <TableCell>{order.product}</TableCell>

                <TableCell>
  ₹{order.amount.toLocaleString("en-IN")}
</TableCell>

                <TableCell>
                  <Chip
                    label={order.status}
                    color={
                      order.status === 'Delivered'
                        ? 'success'
                        : order.status === 'Pending'
                        ? 'warning'
                        : 'info'
                    }
                    size="small"
                  />
                </TableCell>

              </TableRow>

            ))}
          </TableBody>

        </Table>

      </TableContainer>
    </>
  );
}

export default RecentOrders;
