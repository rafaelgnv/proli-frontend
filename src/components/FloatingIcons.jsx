import LogoMark from './LogoMark';

// Posições fixas (não aleatórias a cada render, para o layout não "pular"
// entre re-renderizações) concentradas no topo e no rodapé — áreas mais
// escuras da imagem de fundo — deixando o centro livre para o card.
// Cada ícone usa uma das 3 variantes de flutuação (floatIcon--a/b/c),
// definidas no index.css, para não parecerem sincronizados.
const ICONS = [
  { top: '5%', left: '9%', size: 38, opacity: 0.16, blur: 2, duration: 17, delay: 0, variant: 'a' },
  { top: '9%', left: '80%', size: 24, opacity: 0.14, blur: 1.5, duration: 21, delay: 2.2, variant: 'b' },
  { top: '16%', left: '46%', size: 50, opacity: 0.11, blur: 3, duration: 19, delay: 4.1, variant: 'c' },
  { top: '3%', left: '62%', size: 20, opacity: 0.19, blur: 1, duration: 14, delay: 1, variant: 'b' },
  { top: '20%', left: '20%', size: 18, opacity: 0.15, blur: 1, duration: 16, delay: 3.3, variant: 'a' },

  { bottom: '7%', left: '14%', size: 44, opacity: 0.15, blur: 2, duration: 20, delay: 3, variant: 'a' },
  { bottom: '13%', left: '72%', size: 28, opacity: 0.18, blur: 1.5, duration: 15, delay: 5, variant: 'c' },
  { bottom: '4%', left: '40%', size: 22, opacity: 0.14, blur: 1, duration: 22, delay: 1.5, variant: 'b' },
  { bottom: '18%', left: '88%', size: 34, opacity: 0.12, blur: 2.5, duration: 18, delay: 2.6, variant: 'a' },
  { bottom: '9%', left: '55%', size: 16, opacity: 0.2, blur: 0.5, duration: 13, delay: 0.6, variant: 'c' },
];

export default function FloatingIcons() {
  return (
    <>
      {ICONS.map((icon, i) => (
        <LogoMark
          key={i}
          showText={false}
          size={icon.size}
          className={`floatIcon floatIcon--${icon.variant}`}
          style={{
            top: icon.top,
            bottom: icon.bottom,
            left: icon.left,
            opacity: icon.opacity,
            filter: `blur(${icon.blur}px)`,
            animationDuration: `${icon.duration}s`,
            animationDelay: `${icon.delay}s`
          }}
        />
      ))}
    </>
  );
}
