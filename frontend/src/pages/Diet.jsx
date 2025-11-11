import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import styles from '../styles/Diet.module.css';

const MEAL_TYPES = ['breakfast', 'lunch', 'dinner', 'snack'];
const UNITS = ['g', 'kg', 'ml', 'oz', 'lb', 'cup', 'tbsp', 'tsp', 'piece'];

export default function Diet() {
  const { user } = useAuth();
  const [dailySummary, setDailySummary] = useState(null);
  const [entries, setEntries] = useState([]);
  const [waterIntake, setWaterIntake] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Form state
  const [formData, setFormData] = useState({
    meal_type: 'breakfast',
    food_name: '',
    quantity: '',
    unit: 'g'
  });

  useEffect(() => {
    fetchDietData();
  }, []);

  const fetchDietData = async () => {
    try {
      const token = localStorage.getItem('token');
      const headers = { 'Authorization': `Bearer ${token}` };

      // Fetch all data in parallel
      const [summaryRes, entriesRes, waterRes] = await Promise.all([
        fetch('http://localhost:8000/api/diet/summary/today', { headers }),
        fetch('http://localhost:8000/api/diet/today', { headers }),
        fetch('http://localhost:8000/api/diet/water/today', { headers })
      ]);

      const summaryData = await summaryRes.json();
      const entriesData = await entriesRes.json();
      const waterData = await waterRes.json();

      setDailySummary(summaryData);
      setEntries(entriesData);
      setWaterIntake(waterData);
    } catch (err) {
      console.error('Error fetching diet data:', err);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const token = localStorage.getItem('token');
      const response = await fetch('http://localhost:8000/api/diet/entry', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          ...formData,
          quantity: parseFloat(formData.quantity)
        })
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.detail || 'Failed to log food');
      }

      // Reset form and refresh data
      setFormData({
        meal_type: 'breakfast',
        food_name: '',
        quantity: '',
        unit: 'g'
      });
      setShowForm(false);
      await fetchDietData();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteEntry = async (entryId) => {
    try {
      const token = localStorage.getItem('token');
      await fetch(`http://localhost:8000/api/diet/entry/${entryId}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      await fetchDietData();
    } catch (err) {
      console.error('Error deleting entry:', err);
    }
  };

  const handleAddWater = async (glasses) => {
    try {
      const token = localStorage.getItem('token');
      await fetch('http://localhost:8000/api/diet/water', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ glasses })
      });
      await fetchDietData();
    } catch (err) {
      console.error('Error adding water:', err);
    }
  };

  const getProgressPercentage = (current, goal) => {
    return Math.min((current / goal) * 100, 100);
  };

  const groupEntriesByMeal = () => {
    const grouped = {
      breakfast: [],
      lunch: [],
      dinner: [],
      snack: []
    };

    entries.forEach(entry => {
      if (grouped[entry.meal_type]) {
        grouped[entry.meal_type].push(entry);
      }
    });

    return grouped;
  };

  const mealEntries = groupEntriesByMeal();

  return (
    <div className={styles.dietContainer}>
      <div className={styles.header}>
        <h1>Diet Tracker</h1>
        <button 
          className={styles.addButton}
          onClick={() => setShowForm(!showForm)}
        >
          {showForm ? '✕ Cancel' : '+ Log Food'}
        </button>
      </div>

      {/* Food Logging Form */}
      {showForm && (
        <div className={styles.formCard}>
          <h2>Log Food Entry</h2>
          {error && <div className={styles.error}>{error}</div>}
          <form onSubmit={handleSubmit}>
            <div className={styles.formRow}>
              <div className={styles.formGroup}>
                <label>Meal Type</label>
                <select
                  name="meal_type"
                  value={formData.meal_type}
                  onChange={handleInputChange}
                  required
                >
                  {MEAL_TYPES.map(type => (
                    <option key={type} value={type}>
                      {type.charAt(0).toUpperCase() + type.slice(1)}
                    </option>
                  ))}
                </select>
              </div>

              <div className={styles.formGroup}>
                <label>Food Name</label>
                <input
                  type="text"
                  name="food_name"
                  value={formData.food_name}
                  onChange={handleInputChange}
                  placeholder="e.g., chicken breast"
                  required
                />
              </div>
            </div>

            <div className={styles.formRow}>
              <div className={styles.formGroup}>
                <label>Quantity</label>
                <input
                  type="number"
                  name="quantity"
                  value={formData.quantity}
                  onChange={handleInputChange}
                  placeholder="200"
                  step="0.1"
                  required
                />
              </div>

              <div className={styles.formGroup}>
                <label>Unit</label>
                <select
                  name="unit"
                  value={formData.unit}
                  onChange={handleInputChange}
                  required
                >
                  {UNITS.map(unit => (
                    <option key={unit} value={unit}>{unit}</option>
                  ))}
                </select>
              </div>
            </div>

            <button 
              type="submit" 
              className={styles.submitButton}
              disabled={loading}
            >
              {loading ? 'Calculating...' : 'Add Entry'}
            </button>
          </form>
        </div>
      )}

      <div className={styles.mainContent}>
        {/* Daily Summary */}
        {dailySummary && (
          <div className={styles.summaryCard}>
            <h2>Today's Summary</h2>
            <div className={styles.macroGrid}>
              {/* Calories */}
              <div className={styles.macroItem}>
                <div className={styles.macroHeader}>
                  <span className={styles.macroLabel}>Calories</span>
                  <span className={styles.macroValue}>
                    {Math.round(dailySummary.calories)} / {Math.round(dailySummary.calorie_goal)}
                  </span>
                </div>
                <div className={styles.progressBar}>
                  <div 
                    className={styles.progressFill}
                    style={{ 
                      width: `${getProgressPercentage(dailySummary.calories, dailySummary.calorie_goal)}%`,
                      backgroundColor: '#ff6b35'
                    }}
                  />
                </div>
              </div>

              {/* Protein */}
              <div className={styles.macroItem}>
                <div className={styles.macroHeader}>
                  <span className={styles.macroLabel}>Protein</span>
                  <span className={styles.macroValue}>
                    {Math.round(dailySummary.protein)}g / {Math.round(dailySummary.protein_goal)}g
                  </span>
                </div>
                <div className={styles.progressBar}>
                  <div 
                    className={styles.progressFill}
                    style={{ 
                      width: `${getProgressPercentage(dailySummary.protein, dailySummary.protein_goal)}%`,
                      backgroundColor: '#ffd23f'
                    }}
                  />
                </div>
              </div>

              {/* Carbs */}
              <div className={styles.macroItem}>
                <div className={styles.macroHeader}>
                  <span className={styles.macroLabel}>Carbs</span>
                  <span className={styles.macroValue}>{Math.round(dailySummary.carbs)}g</span>
                </div>
                <div className={styles.progressBar}>
                  <div 
                    className={styles.progressFill}
                    style={{ 
                      width: '100%',
                      backgroundColor: '#9d4edd'
                    }}
                  />
                </div>
              </div>

              {/* Fats */}
              <div className={styles.macroItem}>
                <div className={styles.macroHeader}>
                  <span className={styles.macroLabel}>Fats</span>
                  <span className={styles.macroValue}>{Math.round(dailySummary.fats)}g</span>
                </div>
                <div className={styles.progressBar}>
                  <div 
                    className={styles.progressFill}
                    style={{ 
                      width: '100%',
                      backgroundColor: '#06d6a0'
                    }}
                  />
                </div>
              </div>

              {/* Fiber */}
              <div className={styles.macroItem}>
                <div className={styles.macroHeader}>
                  <span className={styles.macroLabel}>Fiber</span>
                  <span className={styles.macroValue}>{Math.round(dailySummary.fiber)}g</span>
                </div>
                <div className={styles.progressBar}>
                  <div 
                    className={styles.progressFill}
                    style={{ 
                      width: '100%',
                      backgroundColor: '#118ab2'
                    }}
                  />
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Water Tracker */}
        {waterIntake && (
          <div className={styles.waterCard}>
            <h2>Water Intake</h2>
            <div className={styles.waterDisplay}>
              <div className={styles.glassCount}>
                {waterIntake.glasses} glasses ({waterIntake.total_ml}ml)
              </div>
              <div className={styles.waterButtons}>
                <button 
                  className={styles.waterButton}
                  onClick={() => handleAddWater(1)}
                >
                  + 1 Glass
                </button>
                <button 
                  className={styles.waterButton}
                  onClick={() => handleAddWater(2)}
                >
                  + 2 Glasses
                </button>
              </div>
            </div>
            <div className={styles.waterGlasses}>
              {Array.from({ length: 8 }).map((_, i) => (
                <div 
                  key={i}
                  className={`${styles.glass} ${i < waterIntake.glasses ? styles.glassFilled : ''}`}
                >
                  💧
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Meal Entries */}
      <div className={styles.mealsSection}>
        <h2>Today's Meals</h2>
        {MEAL_TYPES.map(mealType => {
          const mealEntryList = mealEntries[mealType];
          if (mealEntryList.length === 0) return null;

          return (
            <div key={mealType} className={styles.mealGroup}>
              <h3 className={styles.mealTitle}>
                {mealType.charAt(0).toUpperCase() + mealType.slice(1)}
              </h3>
              <div className={styles.entriesList}>
                {mealEntryList.map(entry => (
                  <div key={entry.id} className={styles.entryCard}>
                    <div className={styles.entryHeader}>
                      <span className={styles.foodName}>{entry.food_name}</span>
                      <button
                        className={styles.deleteButton}
                        onClick={() => handleDeleteEntry(entry.id)}
                      >
                        ✕
                      </button>
                    </div>
                    <div className={styles.entryDetails}>
                      <span>{entry.quantity}{entry.unit}</span>
                    </div>
                    <div className={styles.entryMacros}>
                      <span className={styles.macro}>
                        <strong>{Math.round(entry.calories)}</strong> cal
                      </span>
                      <span className={styles.macro}>
                        <strong>{Math.round(entry.protein)}g</strong> protein
                      </span>
                      <span className={styles.macro}>
                        <strong>{Math.round(entry.carbs)}g</strong> carbs
                      </span>
                      <span className={styles.macro}>
                        <strong>{Math.round(entry.fats)}g</strong> fat
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
        
        {entries.length === 0 && (
          <div className={styles.emptyState}>
            <p>No meals logged yet today. Click "Log Food" to get started!</p>
          </div>
        )}
      </div>
    </div>
  );
}
