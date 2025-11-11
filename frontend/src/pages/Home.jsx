// src/pages/Home.jsx
import React from "react";
import { Link } from "react-router-dom";
import styles from "../styles/Home.module.css";

export default function Home() {
  return (
    <div className={styles.container}>
      <div className={styles.hero}>
        <h1 className={styles.title}>
          Fitness Tracker
        </h1>
        <p className={styles.subtitle}>
          Track your fitness journey, monitor your progress, and achieve your health goals with our comprehensive fitness tracking platform.
        </p>
        <div className={styles.ctaButtons}>
          <Link to="/register" className={styles.primaryButton}>
            Get Started 💪
          </Link>
          <button type="button" className={styles.secondaryButton}>
            Learn More
          </button>
        </div>
      </div>

      <div className={styles.featuresGrid}>
        {[
          { icon: "📊", title: "Track Progress", desc: "Monitor your fitness metrics and see your improvements over time" },
          { icon: "🎯", title: "Set Goals", desc: "Define personalized fitness goals and work towards achieving them" },
          { icon: "🥗", title: "Diet Plans", desc: "Get customized meal plans based on your preferences and goals" },
          { icon: "💪", title: "Workout Routines", desc: "Access tailored workout plans designed for your fitness level" }
        ].map((feature, i) => (
          <div key={i} className={styles.featureCard}>
            <div className={styles.featureIcon}>{feature.icon}</div>
            <h3 className={styles.featureTitle}>
              {feature.title}
            </h3>
            <p className={styles.featureDesc}>
              {feature.desc}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
