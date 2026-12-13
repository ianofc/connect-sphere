# vite_react_shadcn_ts

> *Integrante do ecossistema **MultiVerso IO · IO Santos Group** — documentação técnica mantida pelo **Agente CLIO** (`Pantheon IO · penta-spec-cli`).*

<div align="center">

**TODO: Document your project here**

![Version](https://img.shields.io/badge/version-0.0.0-4f46e5)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?logo=css3&logoColor=white)
![HTML5](https://img.shields.io/badge/HTML5-E34F26?logo=html5&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-ES2023-F7DF1E?logo=javascript&logoColor=black)
![Node.js](https://img.shields.io/badge/Node.js-20+-339933?logo=node.js&logoColor=white)
![React](https://img.shields.io/badge/React-18+-61DAFB?logo=react&logoColor=black)
![Supabase](https://img.shields.io/badge/Supabase-3ECF8E?logo=supabase&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-06B6D4?logo=tailwindcss&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5+-3178C6?logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-646CFF?logo=vite&logoColor=white)
![CLIO](https://img.shields.io/badge/CLIO_Docs-Pantheon_IO-059669)

</div>

---

## 📖 Sumário

- [Visão Geral](#-visão-geral)
- [Arquitetura & Fluxo](#-arquitetura--fluxo)
- [Stack & Tecnologias Reais](#-stack--tecnologias-reais)
- [Estrutura de Pastas](#-estrutura-de-pastas)
- [Comandos CLI & Scripts](#-comandos-cli--scripts)
- [Documentação Completa (`docs/`)](#-documentação-completa-docs)
- [Como Executar Localmente](#-como-executar-localmente)
- [Testes & Qualidade](#-testes--qualidade)

---

## 🌟 Visão Geral

TODO: Document your project here

| Dimensão | Estado Mapeado no Repositório |
| :--- | :--- |
| **Stack Principal** | `Node.js (TypeScript)` |
| **Versão** | `0.0.0` |
| **Base de Código** | `85` arquivo(s)-fonte · `1` arquivo(s) de teste |
| **Containerização** | Execução local nativa |
| **Endpoints / Scripts** | `0` rota(s) HTTP · `7` script(s) · `0` comando(s) CLI |

---

## 🏗️ Arquitetura & Fluxo

```mermaid
flowchart TB
    USER["Usuário / Cliente / API"]
    subgraph CORE["vite_react_shadcn_ts (Node.js (TypeScript))"]
        src["src (78 arq.)"]
    end
    USER --> src
```

---

## 🛠️ Stack & Tecnologias Reais

| Categoria / Tecnologia | Status no Repositório |
| :--- | :--- |
| **CSS3** | Detectado nos manifestos e código-fonte real |
| **HTML5** | Detectado nos manifestos e código-fonte real |
| **JavaScript** | Detectado nos manifestos e código-fonte real |
| **Node.js** | Detectado nos manifestos e código-fonte real |
| **React** | Detectado nos manifestos e código-fonte real |
| **Supabase** | Detectado nos manifestos e código-fonte real |
| **Tailwind CSS** | Detectado nos manifestos e código-fonte real |
| **TypeScript** | Detectado nos manifestos e código-fonte real |
| **Vite** | Detectado nos manifestos e código-fonte real |

---

## 📁 Estrutura de Pastas

| Módulo | Caminho | Arquivos | Docker | Papel Identificado |
| :--- | :--- | :---: | :---: | :--- |
| **src** | `src/` | 78 | Não | Módulo `src` |

```text
connect-sphere/
├── public/
│   ├── favicon.ico
│   ├── placeholder.svg
│   └── robots.txt
├── src/
│   ├── components/
│   ├── contexts/
│   ├── hooks/
│   ├── lib/
│   ├── pages/
│   ├── test/
│   ├── App.css
│   ├── App.tsx
│   ├── index.css
│   ├── main.tsx
│   └── vite-env.d.ts
├── .gitignore
├── bun.lock
├── bun.lockb
├── components.json
├── eslint.config.js
├── gallery_schema.sql
├── index.html
├── package-lock.json
├── package.json
├── playwright-fixture.ts
├── playwright.config.ts
├── postcss.config.js
├── README.md
├── tailwind.config.ts
├── tsconfig.app.json
├── tsconfig.json
├── tsconfig.node.json
├── vite.config.ts
└── vitest.config.ts
```

---

## ⚡ Comandos CLI & Scripts

- `npm run dev` → `vite`
- `npm run build` → `vite build`
- `npm run build:dev` → `vite build --mode development`
- `npm run lint` → `eslint .`
- `npm run preview` → `vite preview`
- `npm run test` → `vitest run`
- `npm run test:watch` → `vitest`

---

## 📚 Documentação Completa (`docs/`)

| Guia | Descrição |
| :--- | :--- |
| [**docs/ARCHITECTURE.md**](docs/ARCHITECTURE.md) | Topologia do sistema, diagrama Mermaid, responsabilidades dos módulos e superfícies de integração. |
| [**docs/CONTRIBUTING.md**](docs/CONTRIBUTING.md) | Fluxo de contribuição, padrões de commit e checklist de validação Zero-Trust. |

---

## 💻 Como Executar Localmente

### Node.js / Frontend

```bash
npm install
npm run dev
```

---

## ✅ Testes & Qualidade

```bash
npm test
penta-spec doctor -p .
```

---

<div align="center">
Desenvolvido por <b>IO Santos Group / MultiVerso IO</b> · Documentado pelo <b>Agente CLIO (Pantheon IO)</b> em 2026-12-13 23:18 UTC
</div>
