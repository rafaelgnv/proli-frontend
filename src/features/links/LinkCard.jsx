export default function LinkCard({ link, onDelete, onRename, onDragStart }) {
  async function handleCopy(e) {
    e.preventDefault();
    e.stopPropagation();
    try {
      await navigator.clipboard.writeText(link.url);
    } catch {
      /* navegadores sem permissão de clipboard: falha silenciosa é aceitável aqui */
    }
  }

  function handleDelete(e) {
    e.preventDefault();
    e.stopPropagation();
    onDelete(link.id);
  }

  function handleRename(e) {
    e.preventDefault();
    e.stopPropagation();
    onRename(link);
  }

  return (
    <div
      className="card"
      draggable
      onDragStart={(e) => {
        e.dataTransfer.setData('text/plain', link.id);
        onDragStart?.(link.id);
      }}
    >
      {link.thumbUrl ? (
        <img src={link.thumbUrl} alt="prévia do post" loading="lazy" />
      ) : (
        <div className="placeholder">Sem prévia disponível.<br />Clique para abrir o link original.</div>
      )}

      {/* Renderiza o título caso exista */}
      {link.title && <div className="post-title" title={link.title}>{link.title}</div>}

      <a className="open-link" href={link.url} target="_blank" rel="noopener noreferrer" />

      <div className="hoverActions">
        <button className="copyBtn" onClick={handleCopy} title="Copiar link">⧉</button>
        {/* NOVO BOTÃO DE EDITAR */}
        <button className="editBtn" onClick={handleRename} title="Renomear título">✎</button>
        <button className="delBtn" onClick={handleDelete} title="Excluir">✕</button>
      </div>

      {link.tags?.length > 0 && (
        <div className="tagRow">
          {link.tags.map((t) => <span className="tagBadge" key={t}>{t}</span>)}
        </div>
      )}

      <div className="meta">
        <span className="badge">{link.author || 'Link Externo'}</span>
      </div>
    </div>
  );
}