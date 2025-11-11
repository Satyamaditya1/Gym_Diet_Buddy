// src/routes/AppLayout.jsx
import React, { useState, useEffect } from "react";
import { Outlet, Link } from "react-router-dom";
import styles from "../styles/AppLayout.module.css";

export default function AppLayout() {
  const [theme, setTheme] = useState("dark");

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

  return (
    <div style={{ minHeight: "100vh" }}>
      <nav className={styles.nav}>
        <div className={styles.navLeft}>
          <Link to="/" className={styles.logo}>Fitness Tracker</Link>
          <div className={styles.navLinks}>
            <Link to="/" className={styles.navLink}>Home</Link>
            <Link to="/register" className={styles.navLink}>Register</Link>
            <Link to="/login" className={styles.navLink}>Login</Link>
          </div>
        </div>
        <div className={styles.navRight}>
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
