// src/pages/Login.jsx
import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useAuth } from "../context/AuthContext";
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
  const { login } = useAuth();
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: zodResolver(schema) });

  const onSubmit = async (data) => {
    const result = await login(data.identifier, data.password);
    
    if (result.success) {
      navigate("/dashboard");
    } else {
      alert(result.error || "Login failed");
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
