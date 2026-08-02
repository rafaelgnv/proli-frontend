import LogoMark from './LogoMark';

// label é opcional — usado tanto para "Carregando sessão..." (boot do app)
// quanto para "Entrando..." (transição pós-login, ver LoginPage).
export default function SplashScreen({ label }) {
  return (
    <div className="splashScreen">
      <LogoMark size={132} animated showText={false} className="splashLogo" />
      {label && <p className="splashLabel">{label}</p>}
    </div>
  );
}
