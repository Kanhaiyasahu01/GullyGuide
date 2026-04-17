import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useEffect, useRef, useState } from 'react';
import useAuth from '../hooks/useAuth';
import { FiMenu, FiX, FiChevronDown } from 'react-icons/fi';

const Navbar = () => {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const [menuOpen, setMenuOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const profileRef = useRef(null);
  const moreRef = useRef(null);

  const mainLinks = [
    { path: '/', label: 'Home' },
    { path: '/jobs', label: 'Jobs' },
    { path: '/events', label: 'Events' },
    { path: '/news', label: 'News' },
    { path: '/shops', label: 'Shops' },
    { path: '/tourism', label: 'Tourism' },
  ];

  const moreLinks = [
    { path: '/contributors', label: 'Contributors' },
    { path: '/contact', label: 'Contact' },
  ];

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (profileRef.current && !profileRef.current.contains(e.target)) {
        setProfileOpen(false);
      }
      if (moreRef.current && !moreRef.current.contains(e.target)) {
        setMoreOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const glassCapsule =
    "flex items-center gap-2 px-4 py-2 rounded-full " +
    "bg-white/5 backdrop-blur-xl border border-white/10 shadow-lg";

  const activeCapsule =
    "px-4 py-2 rounded-full text-white " +
    "bg-gradient-to-r from-cyan-500 via-purple-500 to-pink-500 shadow-md";

  const inactiveNav =
    "px-4 py-2 rounded-full text-white/70 hover:text-white hover:bg-white/10 transition";

  const dropdownClass =
    "absolute right-0 top-full mt-4 w-44 rounded-2xl overflow-hidden " +
    "bg-[#0b1220] border border-white/10 shadow-xl z-[999] p-2";

  const dropdownItem =
    "w-full flex items-center justify-center px-4 py-2 rounded-xl text-sm text-white/80 " +
    "hover:bg-white/10 hover:text-white transition text-center";

  const logoutItem =
    "w-full flex items-center justify-center px-4 py-2 rounded-xl text-sm text-white " +
    "bg-red-500/20 hover:bg-red-500/40 transition mt-1";

  return (
    <nav className="fixed top-0 left-0 w-full z-50 py-3 bg-[#0b1220] bg-opacity-95 backdrop-blur-xl border-b border-white/10 shadow-xl">

      <div className="flex justify-between items-center px-6">

        {/* ================= LEFT CAPSULE (LOGO -> ABOUT PAGE) ================= */}
        <div
          onClick={() => navigate('/about')}
          className={`${glassCapsule} cursor-pointer`}
        >
          <span className="text-xl md:text-2xl font-bold bg-gradient-to-r from-cyan-400 to-purple-500 text-transparent bg-clip-text">
            GullyGuide
          </span>
        </div>

        {/* ================= CENTER CAPSULE ================= */}
        <div className="hidden md:flex items-center">
          <div className={glassCapsule}>

            {mainLinks.map(({ path, label }) => {
              const active = location.pathname === path;

              return (
                <Link
                  key={path}
                  to={path}
                  className={active ? activeCapsule : inactiveNav}
                >
                  {label}
                </Link>
              );
            })}

            {/* MORE */}
            <div className="relative" ref={moreRef}>
              <button
                onClick={() => setMoreOpen(!moreOpen)}
                className={inactiveNav + " flex items-center gap-1"}
              >
                More <FiChevronDown />
              </button>

              {moreOpen && (
                <div className={dropdownClass}>
                  {moreLinks.map((item) => (
                    <Link
                      key={item.path}
                      to={item.path}
                      onClick={() => setMoreOpen(false)}
                      className={dropdownItem}
                    >
                      {item.label}
                    </Link>
                  ))}
                </div>
              )}
            </div>

          </div>
        </div>

        {/* ================= RIGHT CAPSULE ================= */}
        <div className={glassCapsule}>

          {user ? (
            <div className="relative flex items-center gap-3" ref={profileRef}>

              <span className="text-white/90 text-sm font-medium whitespace-nowrap">
                {user.name}
              </span>

              <button
                onClick={() => setProfileOpen(!profileOpen)}
                className="w-9 h-9 rounded-full bg-gradient-to-r from-orange-400 to-pink-500 text-white font-bold flex items-center justify-center shadow-md"
              >
                {user.name?.[0]?.toUpperCase()}
              </button>

              {profileOpen && (
                <div className={dropdownClass}>

                  <Link to="/profile" className={dropdownItem}>
                    Profile
                  </Link>

                  {user.role === 'admin' && (
                    <>
                      <Link to="/admin" className={dropdownItem}>
                        Admin Panel
                      </Link>
                      <Link to="/admin/contributor-applications" className={dropdownItem}>
                        Contributor Applications
                      </Link>
                    </>
                  )}

                  {user.role === 'normal' && (
                    <Link to="/apply-contributor" className={dropdownItem}>
                      Apply for Contributor
                    </Link>
                  )}

                  <div className="h-px bg-white/10 my-2 mx-2" />

                  <button onClick={logout} className={logoutItem}>
                    Logout
                  </button>

                </div>
              )}
            </div>
          ) : (
            <div className="relative inline-flex items-center rounded-full bg-white/10 border border-white/10 p-1 shadow-inner">
              <span
                className={`absolute inset-y-1 w-1/2 rounded-full bg-orange-500 shadow-lg transition-all duration-300 ease-out ${
                  location.pathname === '/register' ? 'left-1/2' : 'left-1'
                }`}
                style={{ top: '4px' }}
              />

              <Link
                to="/login"
                className={`relative z-10 px-5 py-2 rounded-full text-sm font-medium transition ${
                  location.pathname === '/login'
                    ? 'text-white'
                    : 'text-white/80 hover:text-white'
                }`}
              >
                Login
              </Link>

              <Link
                to="/register"
                className={`relative z-10 px-5 py-2 rounded-full text-sm font-medium transition ${
                  location.pathname === '/register'
                    ? 'text-white'
                    : 'text-white/80 hover:text-white'
                }`}
              >
                Register
              </Link>
            </div>
          )}

          <button
            className="md:hidden text-white text-xl ml-2"
            onClick={() => setMenuOpen(!menuOpen)}
          >
            {menuOpen ? <FiX /> : <FiMenu />}
          </button>

        </div>

      </div>
    </nav>
  );
};

export default Navbar;