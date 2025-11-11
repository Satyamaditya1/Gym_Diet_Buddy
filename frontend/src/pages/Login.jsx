// src/pages/Login.jsx
import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import styles from "../styles/Login.module.css";

const phoneRegex = /^\+?[1-9]\d{7,14}$/;
const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const schema = z.object({
  identifier: z
    .string()
    .min(1, "Required")
    .refine((v) => emailRegex.test(v) || phoneRegex.test(v), {
      message: "Enter a valid email or phone",
    }),
  password: z.string().min(1, "Required"),
});

export default function Login() {
  const navigate = useNavigate();
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: zodResolver(schema) });

  const onSubmit = async (data) => {
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        alert(err.detail ?? "Login failed");
        return;
      }
      const body = await res.json();
      // backend returns access_token
      if (body.access_token) {
        localStorage.setItem("token", body.access_token);
      }
      // optionally store user id/name
      if (body.user_id) localStorage.setItem("user_id", body.user_id);
      navigate("/");
    } catch (e) {
      alert("Network error. Please try again.");
    }
  };

  return (
    <div className={styles.loginContainer}>
      <h1 className={styles.pageTitle}>Welcome Back</h1>
      
      <div className={styles.formCard}>
        <form onSubmit={handleSubmit(onSubmit)} className="stack form-tight">
          <div>
            <label>Email or Phone <small>*</small></label>
            <input placeholder="you@example.com or +15551234567" {...register("identifier")} aria-invalid={errors.identifier ? "true" : "false"} />
            {errors.identifier ? <span className="error">{errors.identifier.message}</span> : <div className="error-placeholder" />}
          </div>

          <div>
            <label>Password <small>*</small></label>
            <input type="password" placeholder="••••••••" {...register("password")} aria-invalid={errors.password ? "true" : "false"} />
            {errors.password ? <span className="error">{errors.password.message}</span> : <div className="error-placeholder" />}
          </div>

          <button type="submit" className={styles.submitButton} disabled={isSubmitting}>
            {isSubmitting ? "Signing in..." : "Sign in"}
          </button>
        </form>

        <p className={styles.registerPrompt}>
          Don't have an account?{" "}
          <Link to="/register" className={styles.registerLink}>
            Create one
          </Link>
        </p>
      </div>
    </div>
  );
}
