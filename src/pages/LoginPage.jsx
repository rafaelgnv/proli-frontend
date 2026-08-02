import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';
import AuthLayout from '../components/AuthLayout';
import LogoMark from '../components/LogoMark';
import SplashScreen from '../components/SplashScreen';

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [transitioning, setTransitioning] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await login(email, password);
      // Mostra a logo animada por um instante antes de ir para o painel,
      // em vez de trocar de tela abruptamente.
      setTransitioning(true);
      setTimeout(() => navigate('/'), 650);
    } catch (err) {
      setError(err.response?.data?.message || 'E-mail ou senha inválidos.');
      setSubmitting(false);
    }
  }

  if (transitioning) return <SplashScreen label="Entrando..." />;

  return (
    <AuthLayout>
      <LogoMark size={50} showText={false} animated className="authLogo" />
      <h1>Entrar no <span className="brandWord">Pro<span className="accent">LI</span></span></h1>
      <p className="sub">Acesse para ver seus links salvos.</p>
      <form onSubmit={handleSubmit}>
        <div className="field">
          <label htmlFor="email">E-mail</label>
          <input id="email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
        </div>
        <div className="field">
          <div className="fieldLabelRow">
            <label htmlFor="password">Senha</label>
            <Link to="/forgot-password" className="forgotLink">Esqueci a senha</Link>
          </div>
          <input id="password" type="password" required value={password} onChange={(e) => setPassword(e.target.value)} />
        </div>
        {error && <span className="errorMsg">{error}</span>}
        <button className="btn-primary" type="submit" disabled={submitting}>
          {submitting ? 'Entrando...' : 'Entrar'}
        </button>
      </form>
      <div className="switchLink">
        Ainda não tem conta? <Link to="/register">Cadastre-se</Link>
      </div>
    </AuthLayout>
  );
}
