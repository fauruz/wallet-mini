import { type FormEvent, useEffect, useState } from 'react';
import { api, ApiError, getToken, setToken } from './api';
import Dashboard from './Dashboard';
import { Eye, EyeOff } from "lucide-react";

function AuthForm({ onLoggedIn }: { onLoggedIn: () => void }) {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function submit(e: FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      if (mode === 'register') await api.register(email, password);
      const { accessToken } = await api.login(email, password);
      setToken(accessToken);
      onLoggedIn();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Không kết nối được máy chủ');
    } finally {
      setLoading(false);
    }
  }

  return (
      <form className="card" onSubmit={submit}>
        <h2>{mode === 'login' ? 'Đăng nhập' : 'Đăng ký'}</h2>
        <div className="row">
          <input type="email" placeholder="Email" value={email}
                 onChange={(e) => setEmail(e.target.value)} required />
            <div className="password-field">
                <input type={showPassword ? 'text' : 'password'}
                       placeholder="Mật khẩu (tối thiểu 8 ký tự)" value={password}
                       onChange={(e) => setPassword(e.target.value)} required minLength={8} />
                <button type="button" className="eye"
                        onClick={() => setShowPassword(!showPassword)}
                        aria-label={showPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}>
                    {showPassword ? <Eye size={18} /> : <EyeOff size={18} />}
                </button>
            </div>
            <button className="submit" disabled={loading}>
                {mode === 'login' ? 'Đăng nhập' : 'Đăng ký'}
            </button>
        </div>
        {error && <p className="error">{error}</p>}
        <p>
          <button type="button" className="link"
                  onClick={() => { setMode(mode === 'login' ? 'register' : 'login'); setError(''); }}>
            {mode === 'login' ? 'Chưa có tài khoản? Đăng ký' : 'Đã có tài khoản? Đăng nhập'}
          </button>
        </p>
      </form>
  );
}

export default function App() {
  const [loggedIn, setLoggedIn] = useState(!!getToken());

  useEffect(() => {
    const onExpired = () => setLoggedIn(false);
    window.addEventListener('auth:expired', onExpired);
    return () => window.removeEventListener('auth:expired', onExpired);
  }, []);

  if (!loggedIn) return <AuthForm onLoggedIn={() => setLoggedIn(true)} />;
  return (
      <Dashboard
          onLogout={() => {
            setToken(null);
            setLoggedIn(false);
          }}
      />
  );
}