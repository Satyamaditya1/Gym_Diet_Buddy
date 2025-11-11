// src/pages/Dashboard.jsx
import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import styles from "../styles/Dashboard.module.css";

export default function Dashboard() {
  const { user, logout, loading, showProfile } = useAuth();
  const navigate = useNavigate();
  const [profile, setProfile] = useState(null);
  const [loadingProfile, setLoadingProfile] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [editData, setEditData] = useState({});

  useEffect(() => {
    if (!loading && !user) {
      navigate("/login");
      return;
    }
    
    if (user) {
      fetchFullProfile();
    }
  }, [user, loading, navigate]);

  const fetchFullProfile = async () => {
    const token = localStorage.getItem("token");
    try {
      const res = await fetch("/api/auth/me", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      
      if (res.ok) {
        const data = await res.json();
        setProfile(data);
        setEditData(data);
      }
    } catch (error) {
      console.error("Failed to fetch profile:", error);
    } finally {
      setLoadingProfile(false);
    }
  };

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  const handleEditClick = () => {
    setIsEditing(true);
  };

  const handleCancelEdit = () => {
    setIsEditing(false);
    setEditData(profile); // Reset to original data
  };

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setEditData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleSaveProfile = async () => {
    const token = localStorage.getItem("token");
    try {
      const res = await fetch("/api/auth/me", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(editData),
      });
      
      if (res.ok) {
        const updatedProfile = await res.json();
        setProfile(updatedProfile);
        setEditData(updatedProfile);
        setIsEditing(false);
        alert("Profile updated successfully!");
      } else {
        const err = await res.json().catch(() => ({}));
        alert(err.detail || "Failed to update profile");
      }
    } catch (error) {
      console.error("Failed to update profile:", error);
      alert("Network error. Please try again.");
    }
  };

  if (loading || loadingProfile) {
    return (
      <div className={styles.container}>
        <div className={styles.loading}>Loading...</div>
      </div>
    );
  }

  if (!user || !profile) {
    return null;
  }

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <h1 className={styles.title}>Hi {profile.first_name}! 👋</h1>
      </div>

      {showProfile && (
        <div className={styles.profileCard}>
          {!isEditing ? (
            <>
              {/* View Mode */}
              <div className={styles.section}>
                <h2 className={styles.sectionTitle}>Personal Information</h2>
                <div className={styles.infoGrid}>
                  <div className={styles.infoItem}>
                    <span className={styles.label}>Name:</span>
                    <span className={styles.value}>{profile.first_name} {profile.last_name || ''}</span>
                  </div>
                  <div className={styles.infoItem}>
                    <span className={styles.label}>Age:</span>
                    <span className={styles.value}>{profile.age}</span>
                  </div>
                  <div className={styles.infoItem}>
                    <span className={styles.label}>Gender:</span>
                    <span className={styles.value}>{profile.gender?.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}</span>
                  </div>
                  <div className={styles.infoItem}>
                    <span className={styles.label}>Phone:</span>
                    <span className={styles.value}>{profile.phone}</span>
                  </div>
                  {profile.email && (
                    <div className={styles.infoItem}>
                      <span className={styles.label}>Email:</span>
                      <span className={styles.value}>{profile.email}</span>
                    </div>
                  )}
                </div>
              </div>

              <div className={styles.section}>
                <h2 className={styles.sectionTitle}>Fitness Metrics</h2>
                <div className={styles.infoGrid}>
                  <div className={styles.infoItem}>
                    <span className={styles.label}>Height:</span>
                    <span className={styles.value}>{profile.height_cm} cm</span>
                  </div>
                  <div className={styles.infoItem}>
                    <span className={styles.label}>Weight:</span>
                    <span className={styles.value}>{profile.weight_kg} kg</span>
                  </div>
                  <div className={styles.infoItem}>
                    <span className={styles.label}>Goal:</span>
                    <span className={styles.value}>{profile.fitness_goal?.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}</span>
                  </div>
                  <div className={styles.infoItem}>
                    <span className={styles.label}>Diet:</span>
                    <span className={styles.value}>{profile.is_vegetarian ? '🥗 Vegetarian' : '🍖 Non-Vegetarian'}</span>
                  </div>
                </div>
              </div>

              <div className={styles.comingSoon}>
                <p>🚧 More features coming soon!</p>
                <ul>
                  <li>Track your daily progress and workouts</li>
                  <li>View detailed analytics and insights</li>
                  <li>Connect with friends and share achievements</li>
                  <li>Get personalized diet and workout plans</li>
                </ul>
              </div>

              <button onClick={handleEditClick} className={styles.editButton}>
                ✏️ Edit Profile
              </button>
            </>
          ) : (
            <>
              {/* Edit Mode */}
              <div className={styles.section}>
                <h2 className={styles.sectionTitle}>Edit Personal Information</h2>
                <div className="stack form-tight">
                  <div className="form-grid">
                    <div>
                      <label>First Name</label>
                      <input
                        type="text"
                        name="first_name"
                        value={editData.first_name || ''}
                        onChange={handleInputChange}
                      />
                    </div>
                    <div>
                      <label>Last Name</label>
                      <input
                        type="text"
                        name="last_name"
                        value={editData.last_name || ''}
                        onChange={handleInputChange}
                      />
                    </div>
                  </div>

                  <div className="form-grid">
                    <div>
                      <label>Age</label>
                      <input
                        type="number"
                        name="age"
                        value={editData.age || ''}
                        onChange={handleInputChange}
                        min="10"
                        max="110"
                      />
                    </div>
                    <div>
                      <label>Gender</label>
                      <select
                        name="gender"
                        value={editData.gender || ''}
                        onChange={handleInputChange}
                      >
                        <option value="male">Male</option>
                        <option value="female">Female</option>
                        <option value="other">Other</option>
                        <option value="prefer_not_to_say">Prefer Not To Say</option>
                      </select>
                    </div>
                  </div>
                </div>
              </div>

              <div className={styles.section}>
                <h2 className={styles.sectionTitle}>Edit Fitness Metrics</h2>
                <div className="stack form-tight">
                  <div className="form-grid">
                    <div>
                      <label>Height (cm)</label>
                      <input
                        type="number"
                        name="height_cm"
                        value={editData.height_cm || ''}
                        onChange={handleInputChange}
                        step="0.1"
                        min="50"
                        max="250"
                      />
                    </div>
                    <div>
                      <label>Weight (kg)</label>
                      <input
                        type="number"
                        name="weight_kg"
                        value={editData.weight_kg || ''}
                        onChange={handleInputChange}
                        step="0.1"
                        min="20"
                        max="400"
                      />
                    </div>
                  </div>

                  <div>
                    <label>Fitness Goal</label>
                    <select
                      name="fitness_goal"
                      value={editData.fitness_goal || ''}
                      onChange={handleInputChange}
                    >
                      <option value="weight_loss">Weight Loss</option>
                      <option value="muscle_gain">Muscle Gain</option>
                      <option value="maintenance">Maintenance</option>
                      <option value="general_fitness">General Fitness</option>
                    </select>
                  </div>

                  <label className="inline">
                    <input
                      type="checkbox"
                      name="is_vegetarian"
                      checked={editData.is_vegetarian || false}
                      onChange={handleInputChange}
                    />
                    <span>I follow a vegetarian diet</span>
                  </label>
                </div>
              </div>

              <div className={styles.editActions}>
                <button onClick={handleSaveProfile} className={styles.saveButton}>
                  💾 Save Changes
                </button>
                <button onClick={handleCancelEdit} className={styles.cancelButton}>
                  ❌ Cancel
                </button>
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
}
