// Marca ProLI reutilizável. Renderiza os dois "elos" que formam o X e,
// opcionalmente, o texto "ProLI" ao lado.
//
// animated=true ativa uma animação de entrada (os elos deslizam e se
// encaixam) seguida de um pulso de brilho contínuo no elo ciano — usada
// na SplashScreen e na transição entre login e painel.
//
// Importante: com showText=false usamos um viewBox próprio, quadrado e
// recortado bem em volta do ícone (em vez do viewBox 160x40 pensado para
// caber o texto). Sem isso, o ícone sobra espaço vazio à direita dentro
// da própria caixa do SVG e parece "descentralizado" mesmo com
// margin:auto no elemento — o problema não era de CSS, era de recorte.
const ICON_VIEW_BOX = '3 6 28 28';
const WORDMARK_VIEW_BOX = '0 0 160 40';

export default function LogoMark({ size = 160, showText = true, animated = false, className = '', style }) {
  const height = showText ? size * (40 / 160) : size;

  return (
    <svg
      className={`logoMark ${animated ? 'logoMark--animated' : ''} ${className}`.trim()}
      style={style}
      xmlns="http://www.w3.org/2000/svg"
      viewBox={showText ? WORDMARK_VIEW_BOX : ICON_VIEW_BOX}
      width={size}
      height={height}
      role="img"
      aria-label="ProLI"
    >
      <g transform="translate(6, 5)">
        <g className="elo elo-neutral">
          <rect
            x="0" y="11" width="22" height="8" rx="4"
            transform="rotate(45, 11, 15)"
            fill="none" stroke="#eef1f3" strokeWidth="2.5" opacity="0.85"
          />
        </g>
        <g className="elo elo-accent">
          <rect
            x="0" y="11" width="22" height="8" rx="4"
            transform="rotate(-45, 11, 15)"
            fill="none" stroke="var(--accent)" strokeWidth="2.5"
            style={{ filter: 'drop-shadow(0px 0px 6px var(--accent))' }}
          />
        </g>
      </g>

      {showText && (
        <text
          x="40" y="27"
          style={{ fontFamily: "'Space Grotesk', sans-serif", fontWeight: 700, fontSize: 22, fill: 'var(--text)' }}
        >
          Pro<tspan style={{ fontWeight: 400, fill: 'var(--accent)' }}>LI</tspan>
        </text>
      )}
    </svg>
  );
}
