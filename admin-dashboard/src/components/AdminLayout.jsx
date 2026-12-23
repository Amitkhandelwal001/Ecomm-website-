import { useEffect, useState } from 'react';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useStore } from '../lib/storeContext';
import Navbar from './Navbar';
import Overlay from './Overlay';
import Sidebar, { NavLinks } from './Sidebar';
import { IconButton, Logo } from './ui';

function AdminLayout() {
  const { authed } = useStore();
  const { pathname } = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => { window.scrollTo(0, 0); }, [pathname]);

  if (!authed) return <Navigate to="/login" replace state={{ from: pathname }} />;

  return (
    <div className="ad">
      <Sidebar />
      <div className="main">
        <Navbar onMenu={() => setMenuOpen(true)} />
        <main className="content"><Outlet /></main>
      </div>
      {menuOpen && (
        <Overlay className="drawer left" label="Navigation" onClose={() => setMenuOpen(false)}>
          <div className="drawer-h">
            <Logo />
            <IconButton icon="x" label="Close navigation" tip={false} onClick={() => setMenuOpen(false)} />
          </div>
          <nav className="nav"><NavLinks onNavigate={() => setMenuOpen(false)} /></nav>
        </Overlay>
      )}
    </div>
  );
}

export default AdminLayout;
