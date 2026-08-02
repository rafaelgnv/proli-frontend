import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import * as authService from '../auth/authService';
import { setAccessToken } from '../api/httpClient';
import AuthLayout from '../components/AuthLayout';
import LogoMark from '../components/LogoMark';
import SplashScreen from '../components/SplashScreen';

const STEP_EMAIL = 1;
const STEP_CODE = 2;
const STEP_PASSWORD = 3;

export default function RegisterPage() {
  const navigate = useNavigate();

  const [step, setStep] = useState(STEP_EMAIL);
  const [email, setEmail] = useState('');
  const [registrationId, setRegistrationId] = useState(null);
  const [code, setCode] = useState('');
  const [password, setPassword] = useState('');
  const [passwordConfirm, setPasswordConfirm] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [transitioning, setTransitioning] = useState(false);

  async function handleEmailSubmit(e) {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const { registrationId } = await authService.requestRegistrationCode(email);
      setRegistrationId(registrationId);
      setStep(STEP_CODE);
    } catch (err) {
      setError(err.response?.data?.message || 'Não foi possível enviar o código. Verifique o e-mail informado.');
    } finally {
      setSubmitting(false);
    }
  }

  async function handleCodeSubmit(e) {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await authService.verifyRegistrationCode(registrationId, code);
      setStep(STEP_PASSWORD);
    } catch (err) {
      setError(err.response?.data?.message || 'Código inválido ou expirado.');
    } finally {
      setSubmitting(false);
    }
  }

  async function handlePasswordSubmit(e) {
    e.preventDefault();
    setError('');
    if (password.length < 8) {
      setError('A senha precisa ter pelo menos 8 caracteres.');
      return;
    }
    if (password !== passwordConfirm) {
      setError('As senhas não conferem.');
      return;
    }
    setSubmitting(true);
    try {
      const { accessToken } = await authService.completeRegistration(registrationId, password);
      setAccessToken(accessToken);
      setTransitioning(true);
      setTimeout(() => navigate('/'), 650);
    } catch (err) {
      setError(err.response?.data?.message || 'Não foi possível concluir o cadastro.');
      setSubmitting(false);
    }
  }

  if (transitioning) return <SplashScreen label="Preparando seu painel..." />;

  return (
    <AuthLayout>
      <LogoMark size={224} showText={false} animated className="authLogo" />
      <h1>Criar conta no <span className="brandWord">Pro<span className="accent">LI</span></span></h1>
      <p className="sub">
        {step === STEP_EMAIL && 'Informe seu e-mail para receber o código de verificação.'}
        {step === STEP_CODE && `Enviamos um código para ${email}. Informe-o abaixo.`}
        {step === STEP_PASSWORD && 'Defina sua senha para concluir o cadastro.'}
      </p>

      <div className="stepIndicator">
        <div className={`step ${step >= STEP_EMAIL ? (step === STEP_EMAIL ? 'active' : 'done') : ''}`} />
        <div className={`step ${step >= STEP_CODE ? (step === STEP_CODE ? 'active' : 'done') : ''}`} />
        <div className={`step ${step >= STEP_PASSWORD ? 'active' : ''}`} />
      </div>

      {step === STEP_EMAIL && (
        <form onSubmit={handleEmailSubmit}>
          <div className="field">
            <label htmlFor="reg-email">E-mail</label>
            <input id="reg-email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
          </div>
          {error && <span className="errorMsg">{error}</span>}
          <button className="btn-primary" type="submit" disabled={submitting}>
            {submitting ? 'Enviando...' : 'Enviar código'}
          </button>
        </form>
      )}

      {step === STEP_CODE && (
        <form onSubmit={handleCodeSubmit}>
          <div className="field">
            <label htmlFor="reg-code">Código de verificação</label>
            <input id="reg-code" type="text" required value={code} onChange={(e) => setCode(e.target.value)} />
          </div>
          {error && <span className="errorMsg">{error}</span>}
          <button className="btn-primary" type="submit" disabled={submitting}>
            {submitting ? 'Verificando...' : 'Verificar código'}
          </button>
          <button
            type="button"
            className="btn-ghost"
            onClick={() => setStep(STEP_EMAIL)}
            disabled={submitting}
          >
            Corrigir e-mail
          </button>
        </form>
      )}

      {step === STEP_PASSWORD && (
        <form onSubmit={handlePasswordSubmit}>
          <div className="field">
            <label htmlFor="reg-pass">Senha</label>
            <input id="reg-pass" type="password" required value={password} onChange={(e) => setPassword(e.target.value)} />
          </div>
          <div className="field">
            <label htmlFor="reg-pass-confirm">Confirmar senha</label>
            <input id="reg-pass-confirm" type="password" required value={passwordConfirm} onChange={(e) => setPasswordConfirm(e.target.value)} />
          </div>
          {error && <span className="errorMsg">{error}</span>}
          <button className="btn-primary" type="submit" disabled={submitting}>
            {submitting ? 'Concluindo...' : 'Concluir cadastro'}
          </button>
        </form>
      )}

      <div className="switchLink">
        Já tem conta? <Link to="/login">Entrar</Link>
      </div>
    </AuthLayout>
  );
}
