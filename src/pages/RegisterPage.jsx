import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { getApiErrorMessage } from "../api/errors";
import "./AuthForm.css";

export default function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError(null);

    if (password.length < 8) {
      setError("Mật khẩu cần ít nhất 8 ký tự.");
      return;
    }

    setSubmitting(true);
    try {
      await register(email, password);
      navigate("/");
    } catch (err) {
      setError(getApiErrorMessage(err, "Đăng ký thất bại, thử lại sau."));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="auth-form">
      <h1 className="auth-form__title">Đăng ký cho quán</h1>
      <p className="auth-form__sub">Tạo tài khoản chủ quán để quản lý hồ sơ minh bạch.</p>

      <form onSubmit={handleSubmit}>
        <label className="auth-form__field">
          <span>Email</span>
          <input type="email" required maxLength={255} value={email} onChange={(e) => setEmail(e.target.value)} />
        </label>
        <label className="auth-form__field">
          <span>Mật khẩu (tối thiểu 8 ký tự)</span>
          <input type="password" required minLength={8} maxLength={100} value={password} onChange={(e) => setPassword(e.target.value)} />
        </label>

        {error && <p className="auth-form__error">{error}</p>}

        <button type="submit" className="auth-form__submit" disabled={submitting}>
          {submitting ? "Đang tạo tài khoản…" : "Đăng ký"}
        </button>
      </form>

      <p className="auth-form__switch">
        Đã có tài khoản? <Link to="/login">Đăng nhập</Link>
      </p>
    </div>
  );
}
