import { useEffect, useMemo, useRef, useState } from 'react';

function normalize(str) {
  return str.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
}

// tagCategories: { "Categoria": ["tag1", "tag2"] }
// selected / onChange: lista de strings controlada pelo componente pai
export default function TagPicker({ tagCategories, selected, onChange }) {
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const wrapRef = useRef(null);

  const allTags = useMemo(() => Object.values(tagCategories).flat(), [tagCategories]);
  const tagToCategory = useMemo(() => {
    const map = {};
    Object.entries(tagCategories).forEach(([cat, tags]) => tags.forEach((t) => { if (!map[t]) map[t] = cat; }));
    return map;
  }, [tagCategories]);

  useEffect(() => {
    function handleClickOutside(e) {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) setOpen(false);
    }
    document.addEventListener('click', handleClickOutside);
    return () => document.removeEventListener('click', handleClickOutside);
  }, []);

  function addTag(tag) {
    const trimmed = tag.trim();
    if (!trimmed) return;
    if (!selected.some((t) => t.toLowerCase() === trimmed.toLowerCase())) {
      onChange([...selected, trimmed]);
    }
    setQuery('');
    setOpen(false);
  }

  function removeTag(tag) {
    onChange(selected.filter((t) => t !== tag));
  }

  const matches = useMemo(() => {
    const q = normalize(query.trim());
    if (!q) return [];
    const used = new Set(selected.map((t) => t.toLowerCase()));
    return allTags.filter((t) => normalize(t).includes(q) && !used.has(t.toLowerCase())).slice(0, 30);
  }, [query, allTags, selected]);

  const grouped = useMemo(() => {
    const byCat = {};
    matches.forEach((t) => {
      const cat = tagToCategory[t] || 'Outros';
      (byCat[cat] = byCat[cat] || []).push(t);
    });
    return byCat;
  }, [matches, tagToCategory]);

  function handleKeyDown(e) {
    if (e.key === 'Enter') {
      e.preventDefault();
      if (matches.length > 0) addTag(matches[0]);
      else if (query.trim()) addTag(query.trim());
    } else if (e.key === 'Escape') {
      setOpen(false);
    } else if (e.key === 'Backspace' && !query && selected.length) {
      removeTag(selected[selected.length - 1]);
    }
  }

  return (
    <div className="tagPicker" ref={wrapRef}>
      {selected.map((tag) => (
        <span className="selectedChip" key={tag}>
          {tag}
          <button type="button" onClick={() => removeTag(tag)}>✕</button>
        </span>
      ))}
      <input
        type="text"
        placeholder="Adicionar tag..."
        value={query}
        onChange={(e) => { setQuery(e.target.value); setOpen(!!e.target.value); }}
        onFocus={() => setOpen(!!query)}
        onKeyDown={handleKeyDown}
      />
      {open && (
        <div className="tagDropdown open">
          {matches.length === 0 ? (
            <div className="noMatch">
              Nenhuma tag encontrada.{' '}
              <strong onClick={() => addTag(query.trim())}>Criar "{query.trim()}"</strong>
            </div>
          ) : (
            Object.entries(grouped).map(([cat, tags]) => (
              <div key={cat}>
                <div className="groupLabel">{cat}</div>
                {tags.map((t) => (
                  <div className="tagOption" key={t} onClick={() => addTag(t)}>{t}</div>
                ))}
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}
