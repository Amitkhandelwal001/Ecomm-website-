
import { useState } from 'react';

import {
  AppBar,
  Toolbar,
  Typography,
  IconButton,
  Avatar,
  Box,
  InputBase,
  Badge
} from '@mui/material';

import NotificationsIcon from '@mui/icons-material/Notifications';
import SearchIcon from '@mui/icons-material/Search';

function Navbar() {

  const [search, setSearch] = useState('');

  return (
    <AppBar
      position="fixed"
      sx={{
        width: 'calc(100% - 240px)',
        ml: '240px',
        backgroundColor: '#ffffff',
        color: '#222222',
        boxShadow: 1
      }}
    >

      <Toolbar>

        {/* Dashboard Title */}
        <Typography variant="h6" sx={{ flexGrow: 1, fontWeight: 'bold' }}>
          Dashboard
        </Typography>

        {/* Search Bar */}
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            backgroundColor: '#f1f3f5',
            borderRadius: 2,
            px: 2,
            mr: 2,
            width: 220
          }}
        >

          <SearchIcon color="action" />

          <InputBase
            placeholder="Search..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            sx={{ ml: 1, width: '100%' }}
          />

        </Box>

        {/* Notification */}
        <IconButton color="inherit">
          <Badge badgeContent={3} color="error">
            <NotificationsIcon />
          </Badge>
        </IconButton>

        {/* Profile */}
        <Avatar
          sx={{
            ml: 2,
            bgcolor: '#1976d2',
            cursor: 'pointer'
          }}
        >
          A
        </Avatar>

      </Toolbar>

    </AppBar>
  );
}

export default Navbar;
