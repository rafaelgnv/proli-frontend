export default function NavBar({ path, canGoBack, canGoForward, onBack, onForward, onGoTo }) {
  return (
    <div className="navBar">
      <button className="navBtn" onClick={onBack} disabled={!canGoBack} title="Voltar">←</button>
      <button className="navBtn" onClick={onForward} disabled={!canGoForward} title="Avançar">→</button>
      <div className="navPath">
        <span className={`crumb ${path.length === 0 ? 'current' : ''}`} onClick={() => onGoTo(null)}>Início</span>
        {path.map((folder, i) => (
          <span key={folder.id}>
            <span className="sep">/</span>
            <span
              className={`crumb ${i === path.length - 1 ? 'current' : ''}`}
              onClick={() => onGoTo(folder.id)}
            >
              {folder.name}
            </span>
          </span>
        ))}
      </div>
    </div>
  );
}
