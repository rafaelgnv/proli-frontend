// Cópia local do catálogo de tags do protótipo original, usada como
// fallback caso a chamada a GET /tags/categories falhe ou ainda não
// exista no backend durante o desenvolvimento inicial.
export const TAG_CATEGORIES = {
  "Tecnologia": ["ia", "inteligência artificial", "programação", "software", "hardware", "segurança digital"],
  "Desenvolvimento": ["javascript", "python", "react", "sql", "docker"],
  "Ciência": ["física", "biologia", "astronomia", "matemática"],
  "Negócios": ["empreendedorismo", "marketing", "finanças", "startup"]
  // ... demais categorias do protótipo original devem ser migradas para
  // uma tabela `tag_categories` / `tags` no banco, para poderem ser
  // administradas sem precisar de novo deploy do front.
};
