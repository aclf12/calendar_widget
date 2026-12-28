# Calendar Widget

Aplicativo multiplataforma (**Windows, Linux e Web/PWA**) para organização de calendário, rotinas diárias e foco, com funcionamento **offline-first** e sincronização opcional na nuvem via **Supabase**.

🌐 **Acessar Versão Web (PWA):** [Calendar Widget Web](https://calendar-widget-tau.vercel.app/)  
📦 **Baixar Instaladores (Windows & Linux):** [Última Release (v2.0.0)](https://github.com/aclf12/calendar_widget/releases/tag/v2.0.0)

---

## ✨ Funcionalidades

### 📅 Calendário e Interface
* Grade mensal interativa com navegação por botões ou scroll do mouse.
* Suporte opcional a **números de semana (padrão ISO)**.
* Destaque automático de feriados nacionais e indicadores coloridos por categoria.
* Botão para recolher/expandir o calendário e tema **Escuro / Claro**.

### ✅ Gestão de Tarefas, Rotinas e Foco
* **Prioridades:** classificação em **Alta**, **Média** e **Baixa** com badges visuais e ordenação inteligente.
* **Edição completa inline:** altere título, data, horários, prioridade, categoria, recorrência e alerta de foco diretamente no cartão.
* **Categorias personalizadas:** criação, edição de nome/cor e remoção sincronizadas.
* **Recorrência flexível:** tarefa única, diária, dias úteis (Seg–Sex), dias personalizados da semana ou mensal.
* **Visão e filtros:** alternância entre *Todas as datas* (com selos de atrasada, hoje e futura) e *Só este dia*, além de filtros rápidos (*Todas*, *Pendentes* e *Concluídas*).
* **Modo Foco e Cascata:** alerta ao encerrar o horário da rotina, cronômetro integrado e extensão rápida (`+5m`, `+10m`, `+15m`) que reorganiza automaticamente horários sobrepostos do dia.

### ☁️ Conta, Perfil e Sincronização (Opcional)
* **Uso 100% local ou em nuvem:** o app funciona sem login; criar uma conta habilita sincronização entre dispositivos.
* **Autenticação e Perfil:** cadastro, login, confirmação de e-mail, redefinição de senha, nome de exibição e foto de perfil (Supabase Auth + Storage).
* **Sincronização sob controle:** opção de auto-sync ao salvar e comandos explícitos de **Enviar (Push)**, **Baixar (Pull)** e **Mesclar (Merge)** com contador de alterações pendentes.
* **Segurança e Privacidade:** banco protegido por **Row Level Security (RLS)**, isolamento local entre contas e exclusão permanente da conta removendo dados do banco, foto no Storage e cópia local.
* **Backup manual:** exportação e importação completa em `.json`.

### 💻 Desktop e 📱 Web / PWA
* **Desktop (Electron):** controle de opacidade, *Sempre visível no topo*, modo *Click-Through*, ícone na bandeja do sistema (Tray) e inicialização automática com o sistema.
* **Web / Mobile (PWA):** instalável no Android, iOS e navegadores desktop com `manifest.webmanifest` e Service Worker (*Network-First* com fallback offline).

---

## 🛠️ Tecnologias Utilizadas

* **Core & UI:** JavaScript (ES Modules), HTML5, CSS3
* **Build & Desktop:** Vite, Electron, electron-builder (NSIS Windows x64, Linux `.deb` / `.AppImage`)
* **Backend & Cloud:** Supabase (Auth, PostgreSQL com RLS, Storage, RPC)
* **Deploy Web & Docs:** Vercel (`vercel.json`) e GitHub Pages (`docs/`)

---

## 📂 Estrutura do Projeto

```text
calendar_widget/
├── assets/               # Ícones do aplicativo desktop
├── docs/                 # Páginas estáticas (confirmação de e-mail e reset de senha)
├── src/
│   ├── core/             # Lógica de calendário, feriados e regras de tarefas
│   ├── public/           # Assets estáticos do PWA (manifest.webmanifest, sw.js, ícones)
│   ├── storage/          # Schema, migrações e repositório local
│   ├── styles/           # Estilos base e componentes
│   ├── sync/             # Cliente Supabase, autenticação e motor de sincronização
│   ├── ui/               # Views (Calendário, To-Do, Cronômetro e Ajustes)
│   ├── app.js            # Orquestração da aplicação e registro do PWA
│   └── index.html        # Ponto de entrada web/renderer
├── vercel.json           # Configuração de build e cabeçalhos PWA na Vercel
├── vite.config.js        # Configuração do Vite (root: src/, outDir: dist-web)
└── package.json
```

---

## 🚀 Como Rodar Localmente

### Pré-requisitos
* [Node.js](https://nodejs.org/) (LTS)
* [Git](https://git-scm.com/)

### Instalação

```bash
git clone [https://github.com/aclf12/calendar_widget.git](https://github.com/aclf12/calendar_widget.git)
cd calendar_widget
npm install
```

### Variáveis de Ambiente (Opcional — para habilitar a Nuvem)

Crie um arquivo `.env` na raiz do projeto (o app roda normalmente em modo local caso o arquivo não exista):

```env
VITE_SUPABASE_URL=[https://seu-projeto.supabase.co](https://seu-projeto.supabase.co)
VITE_SUPABASE_ANON_KEY=sua-chave-anon-publica
VITE_EMAIL_REDIRECT_URL=[https://aclf12.github.io/calendar_widget/confirm.html](https://aclf12.github.io/calendar_widget/confirm.html)
```

> Para instâncias próprias do Supabase, configure as tabelas `categories` e `tasks` (com coluna `priority` e políticas de RLS por `user_id`), o bucket `avatars` no Storage e a função RPC `public.delete_own_account()`.

### Comandos

```bash
# Executar o widget desktop (Electron) em desenvolvimento
npm start

# Gerar build da versão Web / PWA (saída em dist-web/)
npx vite build

# Pré-visualizar a build Web localmente
npx vite preview

# Empacotar instalador Windows (.exe) ou Linux (.deb / .AppImage)
npx electron-builder --win
npx electron-builder --linux
```

---

## 📦 Instalação dos Binários

* **Windows:** baixe o `.exe` na [página de Releases](https://github.com/aclf12/calendar_widget/releases/latest) e execute o instalador. *(Caso o Windows SmartScreen exiba um aviso por ausência de certificado comercial, clique em **Mais informações → Executar assim mesmo**.)*
* **Linux (Debian/Ubuntu):** baixe o `.deb` e instale com `sudo apt install ./calendar-widget_*.deb`.
* **Linux (AppImage):** conceda permissão com `chmod +x Calendar-Widget-*.AppImage` e execute.
* **Celular / Navegador:** abra a versão web e selecione **Instalar app** (Chrome/Edge/Android) ou **Compartilhar → Adicionar à Tela de Início** (Safari/iOS).
