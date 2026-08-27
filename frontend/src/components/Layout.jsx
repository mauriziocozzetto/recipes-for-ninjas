import { useState } from 'react';
import { NavLink, Link, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth';
import { api } from '../api';
import ConfirmDialog from './ConfirmDialog';

const navItems = [
  { to: '/', label: 'Home', icon: (
    <svg className="w-5 ml-2" fill="none" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" stroke="currentColor" viewBox="0 0 24 24"><path d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"></path></svg>
  )},
  { to: '/about', label: 'About', icon: (
    <svg className="w-5 ml-2" fill="none" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" stroke="currentColor" viewBox="0 0 24 24"><path d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z"></path></svg>
  )},
  { to: '/contact', label: 'Contact', icon: (
    <svg className="w-5 ml-2" fill="none" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" stroke="currentColor" viewBox="0 0 24 24"><path d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"></path></svg>
  )},
];

export default function Layout() {
  const [open, setOpen] = useState(false);
  const [showDeleteAccount, setShowDeleteAccount] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  const handleDeleteAccount = async () => {
    setDeleting(true);
    try {
      await api.deleteAccount();
      setShowDeleteAccount(false);
      await logout();
      navigate('/');
    } catch {
      setShowDeleteAccount(false);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="grid md:grid-cols-5">
      <div className="md:col-span-1 md:flex md:justify-end">
        <nav className="text-right w-full">
          <div className="flex justify-between items-center">
            <h1 className="font-bold uppercase p-4 border-b border-gray-100">
              <Link to="/" className="hover:text-gray-700 tracking-widest">Food Ninja</Link>
            </h1>
            <div className="px-4 cursor-pointer md:hidden" onClick={() => setOpen(!open)}>
              <svg className="w-6 h-6" fill="none" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" stroke="currentColor" viewBox="0 0 24 24"><path d="M4 6h16M4 12h16M4 18h16"></path></svg>
            </div>
          </div>
          <ul className={`text-sm mt-6 ${open ? 'block' : 'hidden'} md:block`}>
            {navItems.map((item) => (
              <li key={item.to} className="py-1">
                <NavLink
                  to={item.to}
                  onClick={() => setOpen(false)}
                  className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
                >
                  <span>{item.label}</span>
                  {item.icon}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
      </div>

      <main className="px-16 py-6 md:col-span-4 bg-gray-100 min-h-screen">
        <div className="flex justify-center md:justify-end items-center gap-2">
          {user ? (
            <>
              <span className="text-sm font-bold text-secondary-200">Hi, {user.username}</span>
              <Link to="/add" className="btn text-white bg-primary hover:bg-opacity-80 transition ease-out duration-500">
                Add recipe
              </Link>
              <button onClick={handleLogout} className="btn text-primary border-primary md:border-2 hover:bg-primary hover:text-white transition ease-out duration-500">
                Log out
              </button>
              <button onClick={() => setShowDeleteAccount(true)} className="btn text-secondary-200 border-secondary-200 md:border-2 hover:bg-primary hover:border-primary hover:text-white transition ease-out duration-500">
                Delete account
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="btn text-primary border-primary md:border-2 hover:bg-primary hover:text-white transition ease-out duration-500">Log in</Link>
              <Link to="/signup" className="btn text-primary ml-2 border-primary md:border-2 hover:bg-primary hover:text-white transition ease-out duration-500">Sign up</Link>
            </>
          )}
        </div>
        <Outlet />
      </main>

      <ConfirmDialog
        open={showDeleteAccount}
        title="Delete account"
        message={`Are you sure you want to delete your account, ${user ? user.username : ''}? All your recipes will be permanently deleted. This action cannot be undone.`}
        confirmLabel={deleting ? 'Deleting...' : 'Delete'}
        onConfirm={handleDeleteAccount}
        onCancel={() => setShowDeleteAccount(false)}
      />
    </div>
  );
}