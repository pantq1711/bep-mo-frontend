import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { getApiErrorMessage } from "../api/errors";
import "./AuthForm.css";

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const loggedInUser = await login(email, password);
      navigate(loggedInUser?.role === "ADMIN" ? "/admin" : "/");
    } catch (err) {
      setError(getApiErrorMessage(err, "Email hoặc mật khẩu không đúng."));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="auth-form">
      <h1 className="auth-form__title">Đăng nhập</h1>
      <p className="auth-form__sub">Dành cho chủ quán và quản trị viên.</p>

      <form onSubmit={handleSubmit}>
        <label className="auth-form__field">
          <span>Email</span>
          <input type="email" required maxLength={255} value={email} onChange={(e) => setEmail(e.target.value)} />
        </label>
        <label className="auth-form__field">
          <span>Mật khẩu</span>
          <input type="password" required value={password} onChange={(e) => setPassword(e.target.value)} />
        </label>

        {error && <p className="auth-form__error">{error}</p>}

        <button type="submit" className="auth-form__submit" disabled={submitting}>
          {submitting ? "Đang đăng nhập…" : "Đăng nhập"}
        </button>
      </form>

      <p className="auth-form__switch">
        Chưa có tài khoản? <Link to="/register">Đăng ký</Link>
      </p>
    </div>
  );
}
