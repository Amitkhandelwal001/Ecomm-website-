
import { useState } from 'react';

import {
  Box,
  Toolbar,
  Typography,
  Button,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Chip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  MenuItem,
  IconButton
} from '@mui/material';

import AddIcon from '@mui/icons-material/Add';
import DeleteIcon from '@mui/icons-material/Delete';
import EditIcon from '@mui/icons-material/Edit';

function Products({ products, setProducts }) {

  // Product Data
 


  // Dialog State
  const [open, setOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');

  // Form Data
  const [formData, setFormData] = useState({
    name: '',
    category: '',
    price: '',
    stock: ''
  });

  // Handle Input Changes
  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  // Add Product
 const handleAddProduct = (e) => {
  e.preventDefault();

  const productData = {
    name: formData.name,
    category: formData.category,
    price: `₹${Number(formData.price).toLocaleString('en-IN')}`,
    stock: Number(formData.stock)
  };

  if (editingId !== null) {
    // UPDATE existing product
    setProducts(
      products.map((product) =>
        product.id === editingId
          ? { ...product, ...productData }
          : product
      )
    );
  } else {
    // ADD new product
    const newProduct = {
      id: Date.now(),
      ...productData
    };

    setProducts([...products, newProduct]);
  }

  setEditingId(null);

  setFormData({
    name: '',
    category: '',
    price: '',
    stock: ''
  });

  setOpen(false);
};

  // Delete Product
  const handleDeleteProduct = (id) => {
    setProducts(
      products.filter((product) => product.id !== id)
    );
  };

  const handleEditProduct = (product) => {
  setEditingId(product.id);

  setFormData({
    name: product.name,
    category: product.category,
    price: product.price.replace(/[₹,]/g, ''),
    stock: product.stock
  });

  setOpen(true);
};

const filteredProducts = products.filter((product) => {
  const matchesSearch = product.name
    .toLowerCase()
    .includes(search.toLowerCase());

  const matchesCategory =
    categoryFilter === 'All' ||
    product.category === categoryFilter;

  return matchesSearch && matchesCategory;
});
  return (
    <Box component="main" sx={{ flexGrow: 1, p: 3 }}>

      <Toolbar />

      {/* Page Header */}
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center'
        }}
      >
        <Typography variant="h4" fontWeight="bold">
          Products
        </Typography>

        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={() => setOpen(true)}
        >
          Add Product
        </Button>
      </Box>
      <TextField
  label="Search Products"
  size="small"
  value={search}
  onChange={(e) => setSearch(e.target.value)}
  sx={{ mt: 3, width: 300 }}
/>

      {/* Products Table */}
      <TableContainer
        component={Paper}
        elevation={2}
        sx={{ mt: 4 }}
      >
        <Table>

          <TableHead>
            <TableRow>
              <TableCell><b>ID</b></TableCell>
              <TableCell><b>Product Name</b></TableCell>
              <TableCell><b>Category</b></TableCell>
              <TableCell><b>Price</b></TableCell>
              <TableCell><b>Stock</b></TableCell>
              <TableCell><b>Status</b></TableCell>
              <TableCell><b>Actions</b></TableCell>
            </TableRow>
          </TableHead>

          <TableBody>
            {filteredProducts.map((product) => (
              <TableRow key={product.id}>

                <TableCell>{product.id}</TableCell>

                <TableCell>{product.name}</TableCell>

                <TableCell>{product.category}</TableCell>

                <TableCell>{product.price}</TableCell>

                <TableCell>{product.stock}</TableCell>

                {/* Status Column */}
                <TableCell>
                  <Chip
                    label={
                      product.stock > 0
                        ? 'Available'
                        : 'Out of Stock'
                    }
                    color={
                      product.stock > 0
                        ? 'success'
                        : 'error'
                    }
                    size="small"
                  />
                </TableCell>

                {/* Actions Column */}
                <TableCell>
                  <IconButton
  color="primary"
  onClick={() => handleEditProduct(product)}
>
  <EditIcon />
</IconButton>

                  <IconButton
                    color="error"
                    onClick={() =>
                      handleDeleteProduct(product.id)
                    }
                  >
                    <DeleteIcon />
                  </IconButton>
                </TableCell>

              </TableRow>
            ))}
          </TableBody>

        </Table>
      </TableContainer>

      {/* Add Product Dialog */}
      <Dialog
        open={open}
        onClose={() => setOpen(false)}
        fullWidth
        maxWidth="sm"
      >
        <DialogTitle>
          Add New Product
        </DialogTitle>

        <Box
          component="form"
          onSubmit={handleAddProduct}
        >
          <DialogContent>

            <TextField
              fullWidth
              label="Product Name"
              name="name"
              value={formData.name}
              onChange={handleChange}
              required
              margin="normal"
            />

            <TextField
              select
              fullWidth
              label="Category"
              name="category"
              value={formData.category}
              onChange={handleChange}
              required
              margin="normal"
            >
              <MenuItem value="Electronics">
                Electronics
              </MenuItem>

              <MenuItem value="Accessories">
                Accessories
              </MenuItem>

              <MenuItem value="Wearables">
                Wearables
              </MenuItem>
            </TextField>

            <TextField
              fullWidth
              label="Price"
              name="price"
              type="number"
              value={formData.price}
              onChange={handleChange}
              required
              slotProps={{
                htmlInput: { min: 0 }
              }}
              margin="normal"
            />

            <TextField
              fullWidth
              label="Stock"
              name="stock"
              type="number"
              value={formData.stock}
              onChange={handleChange}
              required
              slotProps={{
                htmlInput: { min: 0, step: 1 }
              }}
              margin="normal"
            />
            <TextField
              select
              label="Filter by Category"
              size="small"
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              sx={{ mt: 3, ml: 2, width: 200 }}
>
  <MenuItem value="All">All Categories</MenuItem>
  <MenuItem value="Electronics">Electronics</MenuItem>
  <MenuItem value="Accessories">Accessories</MenuItem>
  <MenuItem value="Wearables">Wearables</MenuItem>
</TextField>

          </DialogContent>

          <DialogActions sx={{ p: 3 }}>
            <Button
              onClick={() => {
  setEditingId(null);

  setFormData({
    name: '',
    category: '',
    price: '',
    stock: ''
  });

  setOpen(true);
}}
              color="inherit"
            >
              Cancel
            </Button>

            <Button
              type="submit"
              variant="contained"
            >
              Add Product
            </Button>
          </DialogActions>

        </Box>
      </Dialog>

    </Box>
  );
}

export default Products;
