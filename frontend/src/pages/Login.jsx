
import { useState } from "react";
import {
  LockKeyhole,
  Mail,
  Eye,
  EyeOff,
  LogIn,
  ChartNoAxesCombined,
  ShieldCheck,
  Users,
  TrendingUp,
} from "lucide-react";
import API from "../api";

function Login({ onLogin }) {
  const [email, setEmail] = useState("admin@procrm360.com");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const response = await fetch(`${API}/auth/login`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Login failed");
      }

      onLogin(data);
    } catch (err) {
      setError(err.message || "Unable to connect to server");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      <div className="login-background-shape shape-one"></div>
      <div className="login-background-shape shape-two"></div>

      <div className="login-container">
        <section className="login-showcase">
          <div className="showcase-brand">
            <div className="showcase-logo">
              <ChartNoAxesCombined size={27} />
            </div>
            <span>
              ProCRM<span className="brand-highlight">-360</span>
            </span>
          </div>

          <div className="showcase-content">
            <span className="showcase-tag">
              SMART BUSINESS MANAGEMENT
            </span>

            <h1>
              Manage your business.
              <br />
              <span>Grow without limits.</span>
            </h1>

            <p>
              One powerful workspace to manage customers,
              track leads, monitor sales and understand
              your business performance.
            </p>

            <div className="showcase-features">
              <div>
                <span className="feature-icon">
                  <Users size={19} />
                </span>
                <span>Customer Management</span>
              </div>

              <div>
                <span className="feature-icon">
                  <TrendingUp size={19} />
                </span>
                <span>Sales Performance</span>
              </div>

              <div>
                <span className="feature-icon">
                  <ShieldCheck size={19} />
                </span>
                <span>Secure Workspace</span>
              </div>
            </div>
          </div>

          <div className="showcase-footer">
            © 2026 ProCRM-360. All rights reserved.
          </div>
        </section>

        <section className="login-form-section">
          <div className="login-card">
            <div className="mobile-login-brand">
              <div className="showcase-logo">
                <ChartNoAxesCombined size={24} />
              </div>
              <strong>ProCRM-360</strong>
            </div>

            <div className="login-card-icon">
              <LockKeyhole size={25} />
            </div>

            <span className="login-welcome">WELCOME BACK</span>

            <h2>Sign in to your account</h2>

            <p className="login-subtitle">
              Enter your details to access your workspace.
            </p>

            <form onSubmit={handleLogin}>
              <label htmlFor="login-email">Email Address</label>

              <div className="login-input">
                <Mail size={19} />

                <input
                  id="login-email"
                  type="email"
                  placeholder="Enter your email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  autoComplete="username"
                  required
                />
              </div>

              <label htmlFor="login-password">Password</label>

              <div className="login-input">
                <LockKeyhole size={19} />

                <input
                  id="login-password"
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="current-password"
                  required
                />

                <button
                  type="button"
                  className="password-toggle"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={
                    showPassword ? "Hide password" : "Show password"
                  }
                >
                  {showPassword ? (
                    <EyeOff size={19} />
                  ) : (
                    <Eye size={19} />
                  )}
                </button>
              </div>

              {error && (
                <div className="login-error">
                  {error}
                </div>
              )}

              <button
                type="submit"
                className="login-button"
                disabled={loading}
              >
                {loading ? "Signing in..." : "Sign In"}
                {!loading && <LogIn size={19} />}
              </button>
            </form>

            <div className="login-security">
              <ShieldCheck size={17} />
              <span>Secure Admin Access</span>
            </div>

            <div className="login-card-footer">
              Powered by ProCRM-360
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}

export default Login;
