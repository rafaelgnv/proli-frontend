import LogoMark from './LogoMark';
import FloatingIcons from './FloatingIcons';

// Envolve LoginPage e RegisterPage: fundo com a foto (background-image via
// CSS), o ícone grande centralizado como watermark, vários ícones menores
// espalhados pelo topo/rodapé, e o card com glassmorphism por cima de tudo.
export default function AuthLayout({ children }) {
  return (
    <div className="authWrap">
      <FloatingIcons />
      <LogoMark size={640} showText={false} className="bgWatermark" />
      <div className="authCard">{children}</div>
    </div>
  );
}
