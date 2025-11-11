// src/pages/Registration.jsx
import React from "react";
import { Link } from "react-router-dom";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import styles from "../styles/Registration.module.css";

// Enums should mirror backend values
const genders = ["male", "female", "other", "prefer_not_to_say"];
const goals = ["weight_loss", "muscle_gain", "maintenance", "general_fitness"];

// Simple E.164-ish lenient phone rule; tighten as needed
const phoneRegex = /^\+?[1-9]\d{7,14}$/;
// Strong password: 8+ chars, upper, lower, digit, special
const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[#?!@$%^&*\-]).{8,}$/;

const schema = z.object({
  phone: z.string().regex(phoneRegex, "Invalid phone format"),
  email: z
    .string()
    .email()
    .optional()
    .or(z.literal("").transform(() => undefined)),
  password: z.string().regex(passwordRegex, "Weak password"),
  first_name: z.string().min(1, "Required"),
  last_name: z.string().optional(),
  age: z.coerce.number().int().min(10).max(110), // required
  height: z.coerce.number().min(50).max(250), // required, backend expects 'height'
  weight: z.coerce.number().min(20).max(400), // required, backend expects 'weight'
  gender: z.enum(genders), // required
  goal: z.enum(goals), // required, backend expects 'goal'
  is_vegetarian: z.boolean().default(false),
  // profile_picture_url: z.string().url().optional(), // backend ignores
});

export default function Registration() {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    reset,
  } = useForm({ resolver: zodResolver(schema) });

  const onSubmit = async (data) => {
    // Remove empty optional fields for cleaner payload
    // Only send fields backend expects
    const {
      phone,
      email,
      password,
      first_name,
      last_name,
      age,
      height,
      weight,
      gender,
      goal,
      is_vegetarian
    } = data;
    const payload = {
      phone,
      email,
      password,
      first_name,
      last_name,
      age,
      height,
      weight,
      gender,
      goal,
      is_vegetarian
    };

    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        alert(err.detail ?? "Registration failed");
        return;
      }
      alert("Registered successfully. Please log in.");
      reset();
    } catch (e) {
      alert("Network error. Please try again.");
    }
  };

  return (
    <div className={styles.registrationContainer}>
      <h1 className={styles.pageTitle}>Create Account</h1>
      
      <div className={styles.formCard}>
        <form onSubmit={handleSubmit(onSubmit)} className="stack form-tight">
          <div className="form-grid">
            <div>
              <label>First Name <small>*</small></label>
              <input 
                placeholder="John" 
                {...register("first_name")} 
                aria-invalid={errors.first_name ? "true" : "false"} 
              />
              {errors.first_name ? (
                <span className="error">{errors.first_name.message}</span>
              ) : (
                <div className="error-placeholder"></div>
              )}
            </div>

            <div>
              <label>Last Name</label>
              <input 
                placeholder="Doe" 
                {...register("last_name")} 
                aria-invalid={errors.last_name ? "true" : "false"} 
              />
              <div className="error-placeholder"></div>
            </div>
          </div>

          <div>
            <label>Phone Number <small>*</small></label>
            <input 
              placeholder="+1 555 123 4567" 
              {...register("phone")} 
              aria-invalid={errors.phone ? "true" : "false"} 
            />
            {errors.phone && <span className="error">{errors.phone.message}</span>}
          </div>

          <div>
            <label>Email Address</label>
            <input 
              type="email" 
              placeholder="you@example.com" 
              {...register("email")} 
              aria-invalid={errors.email ? "true" : "false"} 
            />
            {errors.email && <span className="error">{errors.email.message}</span>}
          </div>

          <div>
            <label>Password <small>*</small></label>
            <input 
              type="password" 
              placeholder="••••••••" 
              {...register("password")} 
              aria-invalid={errors.password ? "true" : "false"} 
            />
            <small>Min 8 characters with uppercase, lowercase, number & special character</small>
            {errors.password && <span className="error">{errors.password.message}</span>}
          </div>

          <div className="form-grid">
            <div>
              <label>Age <small>*</small></label>
              <input 
                type="number" 
                placeholder="25" 
                {...register("age", { valueAsNumber: true })} 
                aria-invalid={errors.age ? "true" : "false"} 
              />
              {errors.age ? (
                <span className="error">{errors.age.message}</span>
              ) : (
                <div className="error-placeholder"></div>
              )}
            </div>

            <div>
              <label>Gender <small>*</small></label>
              <select defaultValue="" {...register("gender")} aria-invalid={errors.gender ? "true" : "false"}>
                <option value="" disabled>Select gender</option>
                {genders.map((g) => (
                  <option key={g} value={g}>
                    {g.replace(/_/g, " ").replace(/\b\w/g, l => l.toUpperCase())}
                  </option>
                ))}
              </select>
              {errors.gender ? (
                <span className="error">{errors.gender.message}</span>
              ) : (
                <div className="error-placeholder"></div>
              )}
            </div>
          </div>

          <div className="form-grid">
            <div>
              <label>Height (cm) <small>*</small></label>
              <input 
                type="number" 
                step="0.1" 
                placeholder="175" 
                {...register("height", { valueAsNumber: true })} 
                aria-invalid={errors.height ? "true" : "false"} 
              />
              {errors.height ? (
                <span className="error">{errors.height.message}</span>
              ) : (
                <div className="error-placeholder"></div>
              )}
            </div>

            <div>
              <label>Weight (kg) <small>*</small></label>
              <input 
                type="number" 
                step="0.1" 
                placeholder="70" 
                {...register("weight", { valueAsNumber: true })} 
                aria-invalid={errors.weight ? "true" : "false"} 
              />
              {errors.weight ? (
                <span className="error">{errors.weight.message}</span>
              ) : (
                <div className="error-placeholder"></div>
              )}
            </div>
          </div>

          <div>
            <label>Fitness Goal <small>*</small></label>
            <select defaultValue="" {...register("goal")} aria-invalid={errors.goal ? "true" : "false"}>
              <option value="" disabled>Select your goal</option>
              {goals.map((g) => (
                <option key={g} value={g}>
                  {g.replace(/_/g, " ").replace(/\b\w/g, l => l.toUpperCase())}
                </option>
              ))}
            </select>
            {errors.goal && <span className="error">{errors.goal.message}</span>}
          </div>

          <label className="inline">
            <input type="checkbox" {...register("is_vegetarian")} />
            <span>I follow a vegetarian diet</span>
          </label>

          <button type="submit" className={styles.submitButton} disabled={isSubmitting}>
            {isSubmitting ? "Creating Account..." : "Create Account"}
          </button>
        </form>

        <p className={styles.loginPrompt}>
          Already have an account?{" "}
          <Link to="/login" className={styles.loginLink}>
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
