import { useState } from 'react';

export default function FolderCard({ folder, childCount, onOpen, onRename, onDelete, onDropLink }) {
  const [isDropTarget, setIsDropTarget] = useState(false);

  return (
    <div
      className={`folderCard ${isDropTarget ? 'dropTarget' : ''}`}
      onClick={() => onOpen(folder.id)}
      onDragOver={(e) => { e.preventDefault(); setIsDropTarget(true); }}
      onDragLeave={() => setIsDropTarget(false)}
      onDrop={(e) => {
        e.preventDefault();
        setIsDropTarget(false);
        const linkId = e.dataTransfer.getData('text/plain');
        if (linkId) onDropLink(linkId, folder.id);
      }}
    >
      <div className="folderCardActions">
        <button
          className="renameFolderBtn"
          title="Renomear"
          onClick={(e) => { e.stopPropagation(); onRename(folder); }}
        >✎</button>
        <button
          className="deleteFolderBtn"
          title="Excluir"
          onClick={(e) => { e.stopPropagation(); onDelete(folder.id); }}
        >✕</button>
      </div>
      <svg className="folderIcon" viewBox="0 0 24 24" width="30" height="30" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M3 6a2 2 0 0 1 2-2h4.5l2 2H19a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6z" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
      </svg>
      <div className="folderName">{folder.name}</div>
      <div className="folderMeta">{childCount} {childCount === 1 ? 'item' : 'itens'}</div>
    </div>
  );
}
