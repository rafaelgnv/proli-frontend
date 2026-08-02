import { useState, useRef, useEffect } from 'react';
import { useAuth } from '../auth/AuthContext';
import TagPicker from '../features/tags/TagPicker';
import LogoMark from './LogoMark';

export default function Header({ tagCategories, totalCount, onAddLink, onExport, onImport }) {
  const { logout, user } = useAuth();
  const [url, setUrl] = useState('');
  const [thumbUrl, setThumbUrl] = useState('');
  const [tags, setTags] = useState([]);
  const [submitting, setSubmitting] = useState(false);

  // --- CONTROLE DO MODAL MOBILE ---
  const [isModalOpen, setIsModalOpen] = useState(false);
  const dialogRef = useRef(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (isModalOpen && dialog) {
      dialog.showModal();
    } else if (dialog && dialog.open) {
      dialog.close();
    }
  }, [isModalOpen]);
  // --------------------------------

  async function handleSubmit(e) {
    e.preventDefault();
    if (!url.trim()) return;
    setSubmitting(true);
    try {
      await onAddLink({ url: url.trim(), thumbUrl: thumbUrl.trim() || null, tags });
      setUrl(''); setThumbUrl(''); setTags([]);
      setIsModalOpen(false); // Fecha o modal no celular após salvar com sucesso
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <>
      <header>
        <div className="brand"><LogoMark size={140} /></div>

        {/* --- FORMULÁRIO DESKTOP (Sume no celular) --- */}
        <form onSubmit={handleSubmit} className="desktop-form">
          <input type="url" placeholder="Cole o link do post (X, YouTube...)" required value={url} onChange={(e) => setUrl(e.target.value)} />
          <input type="url" placeholder="URL direta da imagem (opcional)" value={thumbUrl} onChange={(e) => setThumbUrl(e.target.value)} />
          <TagPicker tagCategories={tagCategories} selected={tags} onChange={setTags} />
          <button type="submit" className="btn-primary" disabled={submitting}>
            {submitting ? 'Buscando...' : 'Salvar'}
          </button>
        </form>

        <div className="toolbar">
          {/* --- BOTÃO MOBILE (Sume no computador) --- */}
          <button className="btn-primary mobile-add-btn" onClick={() => setIsModalOpen(true)}>
            + Link
          </button>

          <span className="count hide-on-mobile">{totalCount} posts</span>
          <button className="btn-ghost hide-on-mobile" onClick={onExport}>Exportar</button>
          <button className="btn-ghost hide-on-mobile" onClick={onImport}>Importar</button>
          <span className="count hide-on-mobile">{user?.email}</span>
          
          <button className="btn-ghost" onClick={logout}>Sair</button>
        </div>
      </header>

      {/* --- MODAL DE ADIÇÃO NO MOBILE --- */}
      <dialog ref={dialogRef} onCancel={() => setIsModalOpen(false)}>
        <h2>Salvar Novo Link</h2>
        <form onSubmit={handleSubmit}>
          {/* Inputs estilizados para ocuparem 100% da largura no modal */}
          <input 
            type="url" 
            placeholder="Cole o link do post" 
            required 
            value={url} 
            onChange={(e) => setUrl(e.target.value)} 
            style={{ marginBottom: '12px', width: '100%' }} 
          />
          <input 
            type="url" 
            placeholder="URL da imagem (opcional)" 
            value={thumbUrl} 
            onChange={(e) => setThumbUrl(e.target.value)} 
            style={{ marginBottom: '12px', width: '100%' }} 
          />
          
          <div style={{ marginBottom: '24px' }}>
            <TagPicker tagCategories={tagCategories} selected={tags} onChange={setTags} />
          </div>

          <div className="dlgActions">
            <button type="button" className="btn-cancel" onClick={() => setIsModalOpen(false)}>
              Cancelar
            </button>
            <button type="submit" className="btn-primary" disabled={submitting}>
              {submitting ? 'Salvando...' : 'Salvar'}
            </button>
          </div>
        </form>
      </dialog>
    </>
  );
}
