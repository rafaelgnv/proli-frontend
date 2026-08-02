import { useEffect, useRef } from 'react';

export default function FolderModal({ isOpen, title, initialValue, onClose, onSave }) {
  const dialogRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (isOpen && dialog) {
      dialog.showModal(); // Abre o modal nativo
      if (inputRef.current) {
        inputRef.current.value = initialValue || '';
        inputRef.current.focus(); // Foca no input automaticamente
      }
    } else if (dialog && dialog.open) {
      dialog.close(); // Fecha o modal nativo
    }
  }, [isOpen, initialValue]);

  function handleSubmit(e) {
    e.preventDefault();
    const value = inputRef.current?.value.trim();
    if (value) {
      onSave(value);
    }
  }

  return (
    <dialog ref={dialogRef} onCancel={onClose}>
      <h2>{title}</h2>
      <form onSubmit={handleSubmit}>
        <input ref={inputRef} type="text" placeholder="Nome da pasta" required />
        <div className="dlgActions">
          <button type="button" className="btn-cancel" onClick={onClose}>
            Cancelar
          </button>
          <button type="submit" className="btn-primary">
            Salvar
          </button>
        </div>
      </form>
    </dialog>
  );
}