# ProLI — Arquitetura Frontend (React) + API (Spring Boot)

## 1. Como rodar o frontend

```bash
cd proli-frontend
npm install
cp .env.example .env
npm run dev
```

O `vite.config.js` já faz proxy de `/api/*` para `http://localhost:8080`,
então o backend Spring Boot pode rodar normalmente na porta padrão sem
problema de CORS em desenvolvimento.

# ProLI - Frontend 🌐

O **ProLI** é um painel de gerenciamento de links, favoritos e pastas. Este repositório contém a interface de usuário (Frontend), desenvolvida para ser rápida, responsiva e com suporte nativo aos temas claro e escuro, proporcionando uma experiência de organização hierárquica semelhante à de sistemas operacionais.

> **🔗 Nota:** Este projeto consome a API RESTful do ProLI. Para utilizar todas as funcionalidades da aplicação, também será necessário executar o Backend.
>
> 👉 **Backend:** https://github.com/rafaelgnv/proli-backend

## 2. Estrutura de pastas

```
proli-frontend/
├── index.html
├── vite.config.js
├── package.json
├── .env.example
└── src/
    ├── main.jsx                 # bootstrap do React
    ├── App.jsx                  # rotas (react-router-dom)
    ├── index.css                # visual herdado do protótipo original
    ├── api/
    │   └── httpClient.js        # axios + interceptor JWT + refresh automático
    ├── auth/
    │   ├── AuthContext.jsx      # estado global de sessão (user, roles)
    │   ├── authService.js       # chamadas de login/cadastro/logout
    │   └── PrivateRoute.jsx     # guarda de rota com suporte a RBAC (requiredRole)
    ├── pages/
    │   ├── LoginPage.jsx
    │   ├── RegisterPage.jsx     # cadastro em 3 etapas (e-mail → código → senha)
    │   └── DashboardPage.jsx    # orquestra pastas + links + tags + navegação
    ├── features/
    │   ├── links/
    │   │   ├── linkService.js
    │   │   └── LinkCard.jsx
    │   ├── folders/
    │   │   ├── folderService.js
    │   │   └── FolderCard.jsx
    │   └── tags/
    │       ├── tagService.js
    │       └── TagPicker.jsx
    ├── components/
    │   ├── Header.jsx
    │   └── NavBar.jsx
    └── constants/
        └── tagCategories.js     # fallback local do catálogo de tags
```

Cada "feature" (links, folders, tags) tem seu próprio `service` (chamadas
HTTP) separado dos componentes visuais — assim, quando o contrato da API
mudar, você mexe só no arquivo `*Service.js` correspondente, sem tocar na UI.

## 3. O que muda em relação ao protótipo original

- Tudo que hoje é `localStorage` (`x_pinboard_posts`, `x_pinboard_folders`)
  passa a vir da API: `linkService`, `folderService`, `tagService`.
- A busca de metadados do link (oEmbed do X/YouTube) deixa de ser feita
  direto do navegador (que sofre bloqueio de CORS) e passa a ser um endpoint
  do backend: `POST /links/preview`. O Java chama o oEmbed publicamente e
  devolve título/autor/thumbnail já prontos — resolve de vez o problema de
  CORS mencionado no `helpDlg` do protótipo original.
- Import/export continuam existindo, mas o ideal é o export puxar direto da
  API (`GET /links/export`) e o import enviar o arquivo para
  `POST /links/import`, em vez de mexer em `localStorage`.

## 4. Autenticação, RBAC e cadastro em 3 etapas

### 4.1 Fluxo de cadastro

1. **Tela 1 — E-mail**: usuário informa o e-mail.
   `POST /auth/register/request-code` → backend gera um registro
   temporário (`registration_id`) e um código de 6 dígitos, envia por
   e-mail, e devolve apenas o `registrationId` (nunca o código).
2. **Tela 2 — Código**: usuário informa o código recebido.
   `POST /auth/register/verify-code` → backend valida o código e marca o
   registro temporário como "verificado". Nenhuma senha existe ainda.
3. **Tela 3 — Senha (com confirmação)**: só é liberada após o passo 2.
   O front já valida localmente que "senha" === "confirmar senha" antes de
   chamar `POST /auth/register/complete`, que efetivamente cria o usuário,
   já com a senha em hash (BCrypt) no banco, e devolve o `accessToken`.

Isso está implementado em `RegisterPage.jsx` com um `step` controlado por
estado (`STEP_EMAIL → STEP_CODE → STEP_PASSWORD`).

### 4.2 Sessão (access token + refresh token)

- **Access token** (JWT, curta duração, ex.: 15 min): guardado só em
  memória JS (`httpClient.js`), nunca em `localStorage`, para reduzir a
  superfície de ataque de XSS.
- **Refresh token**: cookie `httpOnly`, `Secure`, `SameSite=Strict`,
  emitido pelo backend no login e usado para renovar o access token via
  `POST /auth/refresh`, sem exigir novo login. O `httpClient.js` já
  intercepta respostas `401` e tenta renovar automaticamente antes de
  redirecionar para `/login`.

### 4.3 RBAC

- O backend inclui a lista de papéis no payload do usuário retornado por
  `/auth/login` e `/users/me` (ex.: `{ "id": 1, "email": "...", "roles": ["USER"] }`).
- `AuthContext.hasRole('ADMIN')` permite condicionar UI e rotas.
- `PrivateRoute` aceita uma prop `requiredRole` para restringir rotas
  inteiras (ex.: um futuro painel administrativo).
- No backend, a autorização real (a que importa de verdade) deve ser
  reforçada com `@PreAuthorize("hasRole('ADMIN')")` nos controllers — o
  RBAC no front é só uma conveniência de UX, nunca a barreira de segurança.

### 4.4 Isolamento de dados por usuário

O front **não filtra nada por usuário** — ele nunca sabe nem precisa saber
o `userId`. Toda requisição carrega o JWT no header `Authorization`, e é o
backend que, em cada `LinkController`/`FolderController`, extrai o usuário
autenticado do `SecurityContextHolder` e filtra as queries por
`WHERE user_id = :currentUserId`. Isso deve ser reforçado a nível de
`@Query` ou de `Specification`, nunca deixado como responsabilidade do
cliente.

## 5. Modelagem de dados (backend Spring Boot + JPA)

```
users
├── id                 BIGINT PK
├── email              VARCHAR UNIQUE NOT NULL
├── password_hash      VARCHAR NOT NULL         (BCrypt)
├── status             VARCHAR   -- ACTIVE, DISABLED
├── created_at         TIMESTAMP
└── (roles via tabela de junção abaixo)

roles
├── id     BIGINT PK
└── name   VARCHAR UNIQUE   -- ex.: 'USER', 'ADMIN'

user_roles                  -- N:N entre users e roles
├── user_id   BIGINT FK -> users.id
└── role_id   BIGINT FK -> roles.id

registration_requests        -- estado temporário do cadastro em 3 etapas
├── id              BIGINT PK  (é o "registrationId" usado pelo front)
├── email           VARCHAR NOT NULL
├── code_hash       VARCHAR NOT NULL   -- hash do código, nunca em texto puro
├── verified_at     TIMESTAMP NULL     -- preenchido após a etapa 2
├── expires_at      TIMESTAMP NOT NULL
└── created_at      TIMESTAMP

refresh_tokens
├── id            BIGINT PK
├── user_id       BIGINT FK -> users.id
├── token_hash    VARCHAR NOT NULL
├── expires_at    TIMESTAMP
└── revoked_at    TIMESTAMP NULL

folders
├── id           BIGINT PK
├── user_id      BIGINT FK -> users.id NOT NULL   -- dono da pasta
├── parent_id    BIGINT FK -> folders.id NULL      -- hierarquia infinita
├── name         VARCHAR NOT NULL
└── created_at   TIMESTAMP

links
├── id           BIGINT PK
├── user_id      BIGINT FK -> users.id NOT NULL   -- dono do link
├── folder_id    BIGINT FK -> folders.id NULL
├── url          VARCHAR NOT NULL
├── title        VARCHAR NULL
├── author       VARCHAR NULL
├── thumb_url    VARCHAR NULL
├── embed_html   TEXT NULL
└── created_at   TIMESTAMP

tags
├── id           BIGINT PK
├── user_id      BIGINT FK -> users.id NULL   -- NULL = tag "de sistema" (catálogo pré-carregado)
├── category     VARCHAR NULL                  -- ex.: 'Tecnologia' (só faz sentido p/ tags de sistema)
└── name         VARCHAR NOT NULL

link_tags                    -- N:N entre links e tags
├── link_id   BIGINT FK -> links.id
└── tag_id    BIGINT FK -> tags.id
```

Pontos importantes:

- **`users.email` único** garante que não existam duas contas com o mesmo
  e-mail; a validação de formato de e-mail deve ocorrer nos dois lados
  (front, por UX; backend, com `@Email` do Bean Validation, por segurança).
- **`registration_requests`** existe separado de `users` justamente para
  que um cadastro incompleto (parou na etapa 2, por exemplo) nunca crie
  linha em `users` nem ocupe o e-mail definitivamente — um job agendado
  pode limpar registros expirados (`expires_at < now()`).
- **`folders.parent_id` auto-relacionado** reproduz a mesma ideia de pastas
  aninhadas sem limite do protótipo original, mas agora persistida e
  escopada por `user_id`.
- **`tags.user_id` nullable** permite duas fontes de tag: as pré-carregadas
  do catálogo (compartilhadas, com `category`) e as que cada usuário cria
  livremente ao digitar algo que não existe na lista.

## 6. Contrato de endpoints (sugerido)

```
Autenticação
POST   /api/auth/register/request-code   { email }                         -> { registrationId }
POST   /api/auth/register/verify-code    { registrationId, code }          -> { verified: true }
POST   /api/auth/register/complete       { registrationId, password }      -> { user, accessToken } (+ set-cookie refresh)
POST   /api/auth/login                   { email, password }               -> { user, accessToken } (+ set-cookie refresh)
POST   /api/auth/refresh                 (cookie refresh)                  -> { accessToken }
POST   /api/auth/logout                  (cookie refresh)                  -> 204

Usuário
GET    /api/users/me                                                       -> { id, email, roles }

Pastas
GET    /api/folders?parentId=                                              -> [ { id, name, parentId, itemCount } ]
POST   /api/folders               { name, parentId }                       -> folder
PATCH  /api/folders/{id}          { name }                                  -> folder
DELETE /api/folders/{id}                                                   -> 204

Links
GET    /api/links?folderId=&tagIds=                                        -> [ link ]
POST   /api/links                 { url, thumbUrl, folderId, tagIds }      -> link
PATCH  /api/links/{id}            { folderId }                             -> link
DELETE /api/links/{id}                                                     -> 204
POST   /api/links/preview         { url }                                  -> { title, author, thumbUrl, embedHtml }

Tags
GET    /api/tags/categories                                                -> { "Tecnologia": [...], ... }
GET    /api/tags                                                           -> [ tag ]
```

Todas as rotas acima (exceto as de `/auth/register/*`, `/auth/login`) exigem
`Authorization: Bearer <accessToken>` e devem ser protegidas por
`@PreAuthorize` / filtro de segurança do Spring Security, resolvendo o
usuário dono dos dados a partir do JWT — nunca a partir de um parâmetro
enviado pelo cliente.
