import React, { useState } from "react";
import { useNavigate, Link } from "react-router";
import api from "../lib/axios";

const RegisterPage = () => {
  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [userName, setUserName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleRegister = async (e) => {
    e.preventDefault();

    try {
      setLoading(true);
      setError("");

      await api.post("/auth/register", { name, userName, email, password });

      // Registration successful
      navigate("/login");
    } catch (error) {
      console.error("Registration error:", error);
      setError(error.response?.data?.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center px-4">
      <div className="w-full max-w-md rounded-xl bg-base-100 p-8 shadow-xl">
        <h1 className="mb-6 text-center text-3xl font-bold">
          Create ThinkNotes Account
        </h1>

        {error && (
          <div className="mb-4 rounded-lg bg-error p-3 text-error-content">
            {error}
          </div>
        )}

        <form onSubmit={handleRegister}>
          {/* Name */}
          <div className="mb-4">
            <label className="mb-2 block font-medium">
              Name
            </label>

            <input
              type="text"
              placeholder="Enter your name"
              className="input input-bordered w-full"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>

          {/* Username */}
          <div className="mb-4">
            <label className="mb-2 block font-medium">
              Username
            </label>

            <input
              type="text"
              placeholder="Choose a username"
              className="input input-bordered w-full"
              value={userName}
              onChange={(e) => setUserName(e.target.value)}
              minLength={3}
              maxLength={30}
              required
            />

            <p className="mt-1 text-sm opacity-70">
              3-30 characters
            </p>
          </div>

          {/* Email */}
          <div className="mb-4">
            <label className="mb-2 block font-medium">
              Email
            </label>

            <input
              type="email"
              placeholder="Enter your email"
              className="input input-bordered w-full"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          {/* Password */}
          <div className="mb-6">
            <label className="mb-2 block font-medium">
              Password
            </label>

            <input
              type="password"
              placeholder="Minimum 6 characters"
              className="input input-bordered w-full"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              minLength={8}
              required
            />
          </div>

          <button
            type="submit"
            className="btn btn-primary w-full"
            disabled={loading}
          >
            {loading ? "Creating Account..." : "Register"}
          </button>
        </form>

        <p className="mt-4 text-center">
          Already have an account?{" "}
          <Link
            to="/login"
            className="link link-primary"
          >
            Login
          </Link>
        </p>
      </div>
    </div>
  );
};

export default RegisterPage;