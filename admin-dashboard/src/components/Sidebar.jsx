
import {
  Drawer,
  Toolbar,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText
} from '@mui/material';

import { NavLink } from 'react-router-dom';

import DashboardIcon from '@mui/icons-material/Dashboard';
import InventoryIcon from '@mui/icons-material/Inventory';
import ShoppingCartIcon from '@mui/icons-material/ShoppingCart';
import PeopleIcon from '@mui/icons-material/People';
import SettingsIcon from '@mui/icons-material/Settings';

function Sidebar() {

  const menuItems = [
    { text: 'Dashboard', path: '/', icon: <DashboardIcon /> },
    { text: 'Products', path: '/products', icon: <InventoryIcon /> },
    { text: 'Orders', path: '/orders', icon: <ShoppingCartIcon /> },
    { text: 'Customers', path: '/customers', icon: <PeopleIcon /> },
    { text: 'Settings', path: '/settings', icon: <SettingsIcon /> }
  ];

  return (

    <Drawer
      variant="permanent"
      sx={{
        width: 240,
        flexShrink: 0,

        '& .MuiDrawer-paper': {
          width: 240,
          boxSizing: 'border-box',
          backgroundColor: '#ffffff'
        }
      }}
    >

      <Toolbar>
        <h3>Admin Panel</h3>
      </Toolbar>

      <List sx={{ px: 1 }}>

        {menuItems.map((item) => (

          <ListItemButton
            key={item.text}
            component={NavLink}
            to={item.path}

            sx={{
              borderRadius: 2,
              mb: 1,

              '&.active': {
                backgroundColor: '#1976d2',
                color: '#ffffff'
              },

              '&.active .MuiListItemIcon-root': {
                color: '#ffffff'
              },

              '&:hover': {
                backgroundColor: '#e3f2fd'
              },

              '&.active:hover': {
                backgroundColor: '#1565c0'
              },

              '& .MuiListItemIcon-root': {
                color: '#555555',
                minWidth: 40
              }
            }}
          >

            <ListItemIcon>
              {item.icon}
            </ListItemIcon>

            <ListItemText primary={item.text} />

          </ListItemButton>

        ))}

      </List>

    </Drawer>

  );
}

export default Sidebar;
