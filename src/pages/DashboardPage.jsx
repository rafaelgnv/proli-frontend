import { useEffect, useMemo, useState, useCallback } from 'react';
import Header from '../components/Header';
import NavBar from '../components/NavBar';
import FolderCard from '../features/folders/FolderCard';
import LinkCard from '../features/links/LinkCard';
import FolderModal from '../features/folders/FolderModal';
import LinkModal from '../features/links/LinkModal'; // <-- Importado corretamente
import * as linkService from '../features/links/linkService';
import * as folderService from '../features/folders/folderService';
import * as tagService from '../features/tags/tagService';
import { TAG_CATEGORIES as FALLBACK_TAG_CATEGORIES } from '../constants/tagCategories';

export default function DashboardPage() {
  const [tagCategories, setTagCategories] = useState(FALLBACK_TAG_CATEGORIES);
  const [links, setLinks] = useState([]);
  const [folders, setFolders] = useState([]);
  const [allFoldersById, setAllFoldersById] = useState({});
  // Busca do cache da aba; se não tiver, usa o valor padrão inicial
  const [navStack, setNavStack] = useState(() => {
    const saved = sessionStorage.getItem('proli_navStack');
    return saved ? JSON.parse(saved) : [null];
  });
  const [navPos, setNavPos] = useState(() => {
    const saved = sessionStorage.getItem('proli_navPos');
    return saved ? JSON.parse(saved) : 0;
  });
  const [currentFolderId, setCurrentFolderId] = useState(() => {
    const saved = sessionStorage.getItem('proli_currentFolderId');
    return saved ? JSON.parse(saved) : null;
  });

  // Salva no cache da aba automaticamente toda vez que a navegação mudar
  useEffect(() => {
    sessionStorage.setItem('proli_navStack', JSON.stringify(navStack));
    sessionStorage.setItem('proli_navPos', JSON.stringify(navPos));
    sessionStorage.setItem('proli_currentFolderId', JSON.stringify(currentFolderId));
  }, [navStack, navPos, currentFolderId]);
  const [activeTags, setActiveTags] = useState(new Set());
  const [loading, setLoading] = useState(true);

  // --- ESTADOS DO MODAL DE PASTA ---
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState('create'); 
  const [folderToEdit, setFolderToEdit] = useState(null);

  // --- ESTADOS DO MODAL DE LINK (NOVO) ---
  const [isLinkModalOpen, setIsLinkModalOpen] = useState(false);
  const [linkToEdit, setLinkToEdit] = useState(null);

  const loadFolderContents = useCallback(async (folderId) => {
    setLoading(true);
    try {
      const [linksData, foldersData] = await Promise.all([
        linkService.listLinks({ folderId }),
        folderService.listFolders({ parentId: folderId })
      ]);
      setLinks(linksData);
      setFolders(foldersData);
      setAllFoldersById((prev) => {
        const next = { ...prev };
        foldersData.forEach((f) => { next[f.id] = f; });
        return next;
      });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    tagService.listTagCategories()
      .then(setTagCategories)
      .catch(() => setTagCategories(FALLBACK_TAG_CATEGORIES));
  }, []);

  useEffect(() => { loadFolderContents(currentFolderId); }, [currentFolderId, loadFolderContents]);

  function goToFolder(folderId) {
    const truncated = navStack.slice(0, navPos + 1);
    const updated = [...truncated, folderId];
    setNavStack(updated);
    setNavPos(updated.length - 1);
    setCurrentFolderId(folderId);
  }
  
  function navBack() {
    if (navPos === 0) return;
    setNavPos(navPos - 1);
    setCurrentFolderId(navStack[navPos - 1]);
  }
  
  function navForward() {
    if (navPos === navStack.length - 1) return;
    setNavPos(navPos + 1);
    setCurrentFolderId(navStack[navPos + 1]);
  }

  const folderPath = useMemo(() => {
    const path = [];
    let cur = currentFolderId ? allFoldersById[currentFolderId] : null;
    while (cur) { path.unshift(cur); cur = cur.parentId ? allFoldersById[cur.parentId] : null; }
    return path;
  }, [currentFolderId, allFoldersById]);

  const allTagsUsed = useMemo(() => {
    const set = new Set();
    links.forEach((l) => (l.tags || []).forEach((t) => set.add(t)));
    return [...set].sort((a, b) => a.localeCompare(b, 'pt-BR'));
  }, [links]);

  const visibleLinks = activeTags.size === 0
    ? links
    : links.filter((l) => (l.tags || []).some((t) => activeTags.has(t)));

  function toggleTag(tag) {
    setActiveTags((prev) => {
      const next = new Set(prev);
      if (tag === '__all__') return new Set();
      if (next.has(tag)) next.delete(tag); else next.add(tag);
      return next;
    });
  }

  // --- ADICIONAR, RENOMEAR E EXCLUIR LINKS ---
  async function handleAddLink({ url, thumbUrl, tags }) {
    let preview = {};
    try {
      preview = await linkService.fetchLinkPreview(url);
    } catch {
      console.log("Não foi possível gerar a prévia");
    }

    const created = await linkService.createLink({
      url,
      title: preview.title || 'Sem título',
      author: preview.author || null,
      thumbUrl: thumbUrl || preview.thumbUrl || null,
      folderId: currentFolderId,
      tagIds: tags
    });
    setLinks((prev) => [created, ...prev]);
  }

  // Abre o modal de link em vez de usar o prompt
  function handleRenameLink(link) {
    setLinkToEdit(link);
    setIsLinkModalOpen(true);
  }

  // Função que o modal vai chamar ao clicar em "Salvar"
  async function handleSaveLinkModal(newTitle) {
    try {
      const updated = await linkService.updateLinkTitle(linkToEdit.id, newTitle);
      setLinks((prev) => prev.map((l) => (l.id === linkToEdit.id ? updated : l)));
      setIsLinkModalOpen(false); // Fecha o modal
    } catch (error) {
      console.error("Erro ao renomear link:", error);
      window.alert("Não foi possível renomear o link. Tente novamente.");
    }
  }

  // A função de deletar link que estava faltando!
  async function handleDeleteLink(linkId) {
    await linkService.deleteLink(linkId);
    setLinks((prev) => prev.filter((l) => l.id !== linkId));
  }

  async function handleDropLinkOnFolder(linkId, folderId) {
    try {
      await linkService.moveLink(linkId, folderId);
      setLinks((prev) => prev.filter((l) => l.id !== linkId));
    } catch (error) {
      console.error("Erro ao mover link:", error);
      window.alert("Não foi possível mover o link. Atualize a página e tente novamente.");
    }
  }

  // --- FUNÇÕES DO MODAL DE PASTAS ---
  function handleCreateFolder() {
    setModalMode('create');
    setFolderToEdit(null);
    setIsModalOpen(true);
  }

  function handleRenameFolder(folder) {
    setModalMode('rename');
    setFolderToEdit(folder);
    setIsModalOpen(true);
  }

  async function handleSaveModal(folderName) {
    try {
      if (modalMode === 'create') {
        const created = await folderService.createFolder({ name: folderName, parentId: currentFolderId });
        setFolders((prev) => [...prev, created]);
      } else if (modalMode === 'rename' && folderToEdit) {
        const updated = await folderService.renameFolder(folderToEdit.id, folderName);
        setFolders((prev) => prev.map((f) => (f.id === folderToEdit.id ? updated : f)));
      }
      setIsModalOpen(false);
    } catch (error) {
      console.error("Erro no modal:", error);
      window.alert("Ocorreu um erro na comunicação com o servidor. Verifique sua conexão e tente novamente.");
    }
  }

  async function handleDeleteFolder(folderId) {
    if (!window.confirm('Excluir esta pasta? O conteúdo volta para o nível anterior.')) return;
    try {
      await folderService.deleteFolder(folderId);
      setFolders((prev) => prev.filter((f) => f.id !== folderId));
    } catch (error) {
      console.error("Erro ao excluir pasta:", error);
      window.alert("Não foi possível excluir a pasta.");
    }
  }

  function handleExport() {
    const blob = new Blob([JSON.stringify({ links, folders }, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'proli-backup.json';
    a.click();
  }

  function handleImport() {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'application/json';
    input.onchange = async () => {
      window.alert('Importação: implemente o endpoint POST /links/import no backend para processar o arquivo.');
    };
    input.click();
  }

  return (
    <div>
      <Header
        tagCategories={tagCategories}
        totalCount={links.length}
        onAddLink={handleAddLink}
        onExport={handleExport}
        onImport={handleImport}
      />

      <NavBar
        path={folderPath}
        canGoBack={navPos > 0}
        canGoForward={navPos < navStack.length - 1}
        onBack={navBack}
        onForward={navForward}
        onGoTo={goToFolder}
      />

      <div className="filterBar">
        <span className="label">Buscar por tag:</span>
        <span className={`chip ${activeTags.size === 0 ? 'active' : ''}`} onClick={() => toggleTag('__all__')}>Tudo</span>
        {allTagsUsed.map((tag) => (
          <span key={tag} className={`chip ${activeTags.has(tag) ? 'active' : ''}`} onClick={() => toggleTag(tag)}>{tag}</span>
        ))}
      </div>

      <main>
        {loading ? (
          <div className="empty">Carregando...</div>
        ) : (
          <div className="grid">
            {folders.map((folder) => (
              <FolderCard
                key={folder.id}
                folder={folder}
                childCount={folder.itemCount ?? 0}
                onOpen={goToFolder}
                onRename={handleRenameFolder}
                onDelete={handleDeleteFolder}
                onDropLink={handleDropLinkOnFolder}
              />
            ))}
            {visibleLinks.map((link) => (
              <LinkCard 
                key={link.id} 
                link={link} 
                onDelete={handleDeleteLink} 
                onRename={handleRenameLink} 
              />
            ))}
          </div>
        )}
        {!loading && folders.length === 0 && visibleLinks.length === 0 && (
          <div className="empty">Nenhum post salvo ainda. Cole um link acima para começar.</div>
        )}
      </main>

      <button id="fabNewFolder" title="Nova pasta" onClick={handleCreateFolder}>+</button>

      <FolderModal
        isOpen={isModalOpen}
        title={modalMode === 'create' ? 'Nova Pasta' : 'Renomear Pasta'}
        initialValue={modalMode === 'rename' ? folderToEdit?.name : ''}
        onClose={() => setIsModalOpen(false)}
        onSave={handleSaveModal}
      />

      {/* --- RENDERIZA O NOVO MODAL AQUI --- */}
      <LinkModal
        isOpen={isLinkModalOpen}
        title="Renomear Título"
        initialValue={linkToEdit?.title || ''}
        onClose={() => setIsLinkModalOpen(false)}
        onSave={handleSaveLinkModal}
      />
    </div>
  );
}