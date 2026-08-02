import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import * as authService from '../auth/authService';
import AuthLayout from '../components/AuthLayout';
import LogoMark from '../components/LogoMark';

const STEP_EMAIL = 1;
const STEP_CODE = 2;
const STEP_PASSWORD = 3;
const STEP_DONE = 4;

export default function ForgotPasswordPage() {
  const navigate = useNavigate();

  const [step, setStep] = useState(STEP_EMAIL);
  const [email, setEmail] = useState('');
  const [resetId, setResetId] = useState(null);
  const [code, setCode] = useState('');
  const [password, setPassword] = useState('');
  const [passwordConfirm, setPasswordConfirm] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  async function handleEmailSubmit(e) {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const { resetId } = await authService.requestPasswordReset(email);
      setResetId(resetId);
      setStep(STEP_CODE);
    } catch (err) {
      // Mensagem genérica também no front: não confirma nem nega se o
      // e-mail existe, para não ajudar a enumerar contas cadastradas.
      setError(err.response?.data?.message || 'Não foi possível processar o pedido. Tente novamente.');
    } finally {
      setSubmitting(false);
    }
  }

  async function handleCodeSubmit(e) {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await authService.verifyPasswordResetCode(resetId, code);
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
      await authService.resetPassword(resetId, password);
      setStep(STEP_DONE);
    } catch (err) {
      setError(err.response?.data?.message || 'Não foi possível redefinir a senha.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <AuthLayout>
      <LogoMark size={224} showText={false} animated className="authLogo" />
      <h1>Redefinir senha</h1>
      <p className="sub">
        {step === STEP_EMAIL && 'Informe o e-mail da sua conta para receber um código de verificação.'}
        {step === STEP_CODE && `Enviamos um código para ${email}, caso essa conta exista. Informe-o abaixo.`}
        {step === STEP_PASSWORD && 'Defina sua nova senha.'}
        {step === STEP_DONE && 'Sua senha foi redefinida com sucesso.'}
      </p>

      {step !== STEP_DONE && (
        <div className="stepIndicator">
          <div className={`step ${step >= STEP_EMAIL ? (step === STEP_EMAIL ? 'active' : 'done') : ''}`} />
          <div className={`step ${step >= STEP_CODE ? (step === STEP_CODE ? 'active' : 'done') : ''}`} />
          <div className={`step ${step >= STEP_PASSWORD ? 'active' : ''}`} />
        </div>
      )}

      {step === STEP_EMAIL && (
        <form onSubmit={handleEmailSubmit}>
          <div className="field">
            <label htmlFor="fp-email">E-mail</label>
            <input id="fp-email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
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
            <label htmlFor="fp-code">Código de verificação</label>
            <input id="fp-code" type="text" required value={code} onChange={(e) => setCode(e.target.value)} />
          </div>
          {error && <span className="errorMsg">{error}</span>}
          <button className="btn-primary" type="submit" disabled={submitting}>
            {submitting ? 'Verificando...' : 'Verificar código'}
          </button>
          <button type="button" className="btn-ghost" onClick={() => setStep(STEP_EMAIL)} disabled={submitting}>
            Corrigir e-mail
          </button>
        </form>
      )}

      {step === STEP_PASSWORD && (
        <form onSubmit={handlePasswordSubmit}>
          <div className="field">
            <label htmlFor="fp-pass">Nova senha</label>
            <input id="fp-pass" type="password" required value={password} onChange={(e) => setPassword(e.target.value)} />
          </div>
          <div className="field">
            <label htmlFor="fp-pass-confirm">Confirmar nova senha</label>
            <input id="fp-pass-confirm" type="password" required value={passwordConfirm} onChange={(e) => setPasswordConfirm(e.target.value)} />
          </div>
          {error && <span className="errorMsg">{error}</span>}
          <button className="btn-primary" type="submit" disabled={submitting}>
            {submitting ? 'Salvando...' : 'Redefinir senha'}
          </button>
        </form>
      )}

      {step === STEP_DONE && (
        <button className="btn-primary" type="button" onClick={() => navigate('/login')} style={{ width: '100%' }}>
          Ir para o login
        </button>
      )}

      {step !== STEP_DONE && (
        <div className="switchLink">
          Lembrou a senha? <Link to="/login">Entrar</Link>
        </div>
      )}
    </AuthLayout>
  );
}
