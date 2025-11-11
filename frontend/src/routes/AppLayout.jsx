// src/routes/AppLayout.jsx
import React, { useState, useEffect } from "react";
import { Outlet, Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import styles from "../styles/AppLayout.module.css";

export default function AppLayout() {
  const [theme, setTheme] = useState("dark");
  const navigate = useNavigate();
  const { isAuthenticated, user, toggleDropdown, showDropdown, setShowDropdown, setShowProfile, logout } = useAuth();

  useEffect(() => {
    const currentTheme = document.documentElement.getAttribute("data-theme");
    setTheme(currentTheme === "light" ? "light" : "dark");
  }, []);

  const toggleTheme = () => {
    const root = document.documentElement;
    const current = root.getAttribute("data-theme");
    const newTheme = current === "light" ? "dark" : "light";
    root.setAttribute("data-theme", newTheme === "light" ? "light" : "");
    setTheme(newTheme);
  };

  const handleDashboardClick = () => {
    if (showProfile) {
      setShowProfile(false);
    }
  };

  const handleProfileClick = () => {
    setShowProfile(true);
    setShowDropdown(false);
    navigate("/dashboard");
  };

  const handleLogoutClick = () => {
    setShowDropdown(false);
    logout();
    navigate("/");
  };

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (showDropdown && !event.target.closest(`.${styles.userMenu}`)) {
        setShowDropdown(false);
      }
    };

    document.addEventListener("click", handleClickOutside);
    return () => document.removeEventListener("click", handleClickOutside);
  }, [showDropdown, setShowDropdown]);

  return (
    <div style={{ minHeight: "100vh" }}>
      <nav className={styles.nav}>
        <div className={styles.navLeft}>
          <Link to="/" className={styles.logo}>Fitness Tracker</Link>
          <div className={styles.navLinks}>
            <Link to="/" className={styles.navLink}>Home</Link>
            {isAuthenticated ? (
              <>
                <Link to="/dashboard" className={styles.navLink} onClick={handleDashboardClick}>Dashboard</Link>
                <Link to="/diet" className={styles.navLink}>Diet</Link>
              </>
            ) : (
              <>
                <Link to="/register" className={styles.navLink}>Register</Link>
                <Link to="/login" className={styles.navLink}>Login</Link>
              </>
            )}
          </div>
        </div>
        <div className={styles.navRight}>
          {isAuthenticated && user && (
            <div className={styles.userMenu}>
              <span className={styles.userName} onClick={toggleDropdown}>
                👋 {user.first_name}
              </span>
              {showDropdown && (
                <div className={styles.dropdown}>
                  <button onClick={handleProfileClick} className={styles.dropdownItem}>
                    👤 Profile
                  </button>
                  <button onClick={handleLogoutClick} className={styles.dropdownItem}>
                    🚪 Logout
                  </button>
                </div>
              )}
            </div>
          )}
          <button type="button" onClick={toggleTheme} className={styles.themeToggle}>
            {theme === "light" ? "🌙 Dark" : "☀️ Light"}
          </button>
        </div>
      </nav>
      <div>
        <Outlet />
      </div>
    </div>
  );
}
