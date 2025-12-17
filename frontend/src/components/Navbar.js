import { Link, useLocation } from 'react-router-dom';
import { useState } from 'react';
import useAuth from '../hooks/useAuth';
import ThemeToggle from './ThemeToggle'; // ✅ import reusable theme toggle

const Navbar = () => {
  const { user, logout } = useAuth();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);

  const navLinks = [
    { path: '/', label: 'Home' },
    { path: '/news', label: 'News' },
    { path: '/jobs', label: 'Jobs' },
    { path: '/events', label: 'Events' },
    { path: '/tourism', label: 'Tourism' },
    { path: '/about', label: 'About' },
    { path: '/contact', label: 'Contact' },
    { path: '/forum', label: 'Forum' },
  ];

  return (
    <nav
      className={`
        fixed top-0 left-0 w-full z-50 backdrop-blur-xl border-b transition-colors duration-300
        bg-white/40 dark:bg-gray-900/40 border-gray-200 dark:border-gray-800
        flex justify-between items-center px-6 py-3 shadow-md font-medium tracking-wide
      `}
      style={{
        fontFamily: `'SF Pro Display', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif`,
      }}
    >
      {/* LEFT LINKS */}
      <div className="flex space-x-6 text-[15px]">
        {navLinks.map(({ path, label }) => (
          <Link
            key={path}
            to={path}
            className={`
              relative transition-all duration-300
              ${location.pathname === path
                ? 'text-primary-600 dark:text-primary-400 after:w-full after:bg-primary-500'
                : 'text-gray-700 dark:text-gray-300 hover:text-primary-500 hover:after:w-full hover:after:bg-primary-500'}
              after:content-[''] after:absolute after:left-0 after:-bottom-1 after:h-[2px] after:w-0
              after:transition-all after:duration-300
            `}
          >
            {label}
          </Link>
        ))}
      </div>

      {/* RIGHT SIDE */}
      <div className="flex items-center space-x-4 relative">
        {/* 🌗 THEME TOGGLE */}
        <ThemeToggle />

        {user ? (
          <div className="relative">
            {/* PROFILE BUTTON */}
            <button
              onClick={() => setMenuOpen(!menuOpen)}
              className="bg-black/10 dark:bg-white/10 text-inherit px-3 py-1 rounded-lg hover:bg-black/20 dark:hover:bg-white/20 transition"
            >
              {user.name} ⌄
            </button>

            {/* DROPDOWN MENU */}
            {menuOpen && (
              <div
                className={`
                  absolute right-0 mt-2 w-44 rounded-xl overflow-hidden shadow-lg z-50
                  bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700
                `}
              >
                <Link
                  to="/profile"
                  className="block px-4 py-2 hover:bg-gray-100 dark:hover:bg-gray-700 transition"
                  onClick={() => setMenuOpen(false)}
                >
                  Profile
                </Link>

                {user.role === 'admin' && (
                  <>
                    <Link
                      to="/admin"
                      className="block px-4 py-2 hover:bg-gray-100 dark:hover:bg-gray-700 transition"
                      onClick={() => setMenuOpen(false)}
                    >
                      Admin Panel
                    </Link>
                    <Link
                      to="/admin/contributor-applications"
                      className="block px-4 py-2 hover:bg-gray-100 dark:hover:bg-gray-700 transition"
                      onClick={() => setMenuOpen(false)}
                    >
                      Contributor Applications
                    </Link>
                  </>
                )}

                {user.role === 'normal' && (
                  <Link
                    to="/apply-contributor"
                    className="block px-4 py-2 hover:bg-gray-100 dark:hover:bg-gray-700 transition"
                    onClick={() => setMenuOpen(false)}
                  >
                    Apply for Contributor
                  </Link>
                )}

                <button
                  onClick={() => {
                    logout();
                    setMenuOpen(false);
                  }}
                  className="w-full text-left px-4 py-2 hover:bg-gray-100 dark:hover:bg-gray-700 transition"
                >
                  Logout
                </button>
              </div>
            )}
          </div>
        ) : (
          <>
            <Link
              to="/login"
              className="bg-black/10 dark:bg-white/10 px-3 py-1 rounded-lg hover:bg-black/20 dark:hover:bg-white/20 transition"
            >
              Login
            </Link>
            <Link
              to="/register"
              className="bg-primary-500 text-white px-3 py-1 rounded-lg hover:bg-primary-600 transition"
            >
              Register
            </Link>
          </>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
