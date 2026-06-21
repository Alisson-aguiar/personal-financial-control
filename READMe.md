cd ~/Desktop/projetos-portifolio/tech-portfolio

cat > README.md << 'EOF'
# 🚀 FinControl - SaaS de Controle Financeiro Pessoal

<div align="center">
  <img src="assets/logo.svg" alt="FinControl Logo" width="200" />
  <p><strong>Controle total das suas finanças pessoais em um só lugar</strong></p>
  
  [![React](https://img.shields.io/badge/React-18-61DAFB?logo=react)](https://reactjs.org/)
  [![TypeScript](https://img.shields.io/badge/TypeScript-5.0-3178C6?logo=typescript)](https://www.typescriptlang.org/)
  [![Node.js](https://img.shields.io/badge/Node.js-18-339933?logo=node.js)](https://nodejs.org/)
  [![GraphQL](https://img.shields.io/badge/GraphQL-E10098?logo=graphql)](https://graphql.org/)
  [![PostgreSQL](https://img.shields.io/badge/PostgreSQL-316192?logo=postgresql)](https://www.postgresql.org/)
  [![License](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)
</div>

---

## 📋 Índice

- [Visão Geral](#-visão-geral)
- [Funcionalidades](#-funcionalidades)
- [Screenshots](#-screenshots)
- [Tecnologias](#-tecnologias)
- [Arquitetura](#-arquitetura)
- [Instalação](#-instalação)
- [Estrutura do Projeto](#-estrutura-do-projeto)
- [API GraphQL](#-api-graphql)
- [Internacionalização](#-internacionalização)
- [Temas](#-temas)
- [Exportação/Importação](#-exportaçãoimportação)
- [SEO](#-seo)
- [Contribuição](#-contribuição)

---

## 📊 Visão Geral

FinControl é uma plataforma SaaS completa para gestão financeira pessoal. Permite controlar receitas, despesas, investimentos e metas financeiras com uma interface moderna e intuitiva.

### ✨ Destaques

- 🔐 Autenticação JWT com registro/login
- 💰 CRUD completo de transações financeiras
- 📈 Acompanhamento de investimentos com atualização em tempo real
- 🎯 Metas financeiras com acompanhamento de progresso
- 📊 Dashboard interativo com gráficos dinâmicos
- 🌐 Internacionalização (EN, PT-BR, ES)
- 🌙 Tema Dark/Light
- 📱 Totalmente responsivo
- 📥 Exportação/Importação de dados (Excel, CSV, PDF)

---

## 🎯 Funcionalidades

### 🔐 Autenticação
- Registro de usuários
- Login com JWT
- Upload de avatar (com compressão)
- Edição de perfil
- Troca de senha

### 📊 Dashboard
- Cards com totais (Saldo, Receitas, Despesas, Metas)
- Gráfico de barras: Receitas vs Despesas
- Gráfico de pizza: Despesas por categoria
- Gráfico de linha: Evolução do saldo
- Transações recentes
- Metas em andamento
- Ações rápidas
- Atualização em tempo real (polling)

### 💰 Transações
- Adicionar receitas e despesas
- Categorização (12 categorias)
- Métodos de pagamento (Crédito, Débito, Dinheiro, PIX)
- Notas/observações
- Exclusão de transações
- Tabela responsiva (desktop) / Cards (mobile)
- Totais dinâmicos

### 📈 Investimentos
- Cadastro de investimentos
- Tipos: Ações, Cripto, Imóveis, Renda Fixa
- Acompanhamento de valor atual
- Rentabilidade
- Atualização simulada de valores
- Barra de progresso de crescimento

### 🎯 Metas Financeiras
- Criação de metas personalizadas
- Escolha de ícones emoji
- Paleta de cores personalizável
- Adicionar fundos
- Barra de progresso geral
- Valor restante para meta

### 📋 Relatórios
- Gráfico de despesas por categoria
- Gráfico de receitas por categoria
- Resumo mensal (Receitas vs Despesas)
- Progresso das metas
- Portfólio de investimentos
- Totais gerais

### 📁 Gerenciamento de Dados
- Exportar transações (Excel, CSV, PDF)
- Exportar investimentos (Excel, CSV, PDF)
- Exportar metas (Excel, CSV, PDF)
- Importar transações via CSV/Excel
- Preview antes da importação
- Download de template

### ⚙️ Configurações
- Upload de foto de perfil
- Edição de nome e email
- Troca de senha
- Preferências de notificações (6 tipos)
- Tema Dark/Light
- 2FA (toggle)

### 🌐 Internacionalização
- 🇺🇸 Inglês (padrão)
- 🇧🇷 Português
- 🇪🇸 Espanhol
- Troca instantânea com reload
- Persistência no localStorage

---

## 📸 Screenshots

<div align="center">

### 🔐 Login & Registro
| Login | Registro |
|:---:|:---:|
| ![Login](assets/login.jpg) | ![Register](assets/register.jpg) |

### 📊 Dashboard
![Dashboard](assets/dashboard.jpg)

### 💰 Transações
![Transactions](assets/transactions.jpg)

### 📈 Investimentos
![Investments](assets/investments.jpg)

### 🎯 Metas
![Goals](assets/goals.jpg)

### 📋 Relatórios
![Reports](assets/reports.jpg)

### 📁 Gerenciamento de Dados
![Data Management](assets/data.jpg)

### ⚙️ Configurações
![Settings](assets/settings.jpg)

</div>

---

## 🛠 Tecnologias

### Frontend

| Tecnologia | Versão | Descrição |
|-----------|--------|-----------|
| [React](https://reactjs.org/) | 18.2 | Biblioteca UI |
| [TypeScript](https://www.typescriptlang.org/) | 5.0 | Tipagem estática |
| [Redux Toolkit](https://redux-toolkit.js.org/) | 1.9 | Gerenciamento de estado |
| [Apollo Client](https://www.apollographql.com/) | 3.8 | Cliente GraphQL |
| [Material-UI](https://mui.com/) | 5.15 | Design System |
| [Recharts](https://recharts.org/) | 2.10 | Gráficos |
| [Framer Motion](https://www.framer.com/motion/) | 10.16 | Animações |
| [React Router](https://reactrouter.com/) | 6.21 | Roteamento |
| [React Dropzone](https://react-dropzone.js.org/) | 14.2 | Upload de arquivos |
| [CountUp](https://github.com/glennreyes/react-countup) | 6.5 | Contadores animados |
| [i18next](https://www.i18next.com/) | 22.5 | Internacionalização |
| [XLSX](https://github.com/SheetJS/sheetjs) | 0.18 | Manipulação Excel |
| [jsPDF](https://github.com/parallax/jsPDF) | 2.5 | Geração PDF |
| [File Saver](https://github.com/eligrey/FileSaver.js) | 2.0 | Download de arquivos |
| [Notistack](https://notistack.com/) | 3.0 | Notificações snackbar |

### Backend

| Tecnologia | Versão | Descrição |
|-----------|--------|-----------|
| [Node.js](https://nodejs.org/) | 18+ | Runtime JavaScript |
| [TypeScript](https://www.typescriptlang.org/) | 5.0 | Tipagem estática |
| [Express](https://expressjs.com/) | 4.21 | Framework HTTP |
| [Apollo Server](https://www.apollographql.com/) | 3.13 | Servidor GraphQL |
| [TypeGraphQL](https://typegraphql.com/) | 2.0 | GraphQL com TypeScript |
| [TypeORM](https://typeorm.io/) | 0.3 | ORM |
| [SQLite](https://www.sqlite.org/) | - | Banco de dados local |
| [JWT](https://jwt.io/) | - | Autenticação |
| [bcryptjs](https://github.com/dcodeIO/bcrypt.js) | 2.4 | Hash de senhas |
| [Winston](https://github.com/winstonjs/winston) | 3.14 | Logging |
| [Helmet](https://helmetjs.github.io/) | 7.1 | Segurança HTTP |
| [CORS](https://github.com/expressjs/cors) | 2.8 | Cross-Origin |
| [Compression](https://github.com/expressjs/compression) | 1.7 | Compressão |
| [Express Rate Limit](https://github.com/nfriedly/express-rate-limit) | 7.4 | Rate limiting |

---

## 🚀 Instalação

### Pré-requisitos

- **Node.js** 18+
- **npm** 9+

### 📥 Clone o repositório

```bash
git clone https://github.com/alisson-aguiar/personal-financial-control.git
cd personal-financial-control


### 🔧 Backend

cd server

## Instalar dependências
npm install --legacy-peer-deps

### Criar arquivo .env
echo "PORT=4000" > .env
echo "JWT_SECRET=your_super_secret_key" >> .env
echo "CLIENT_URL=http://localhost:3000" >> .env

### Iniciar servidor
npm run dev


## 🎨 Frontend

cd client

## Instalar dependências
npm install --legacy-peer-deps

## Iniciar aplicação
npm start

## 🗄️ Banco de Dados
O projeto usa SQLite por padrão (não requer instalação). O arquivo database.sqlite é criado automaticamente na primeira execução.

## 🔌 API GraphQL

## Queries

### Usuário
query { me { id name email avatar role } }

### Transações
query { transactions { id description amount type category date } }
query { totalIncome }
query { totalExpenses }

### Investimentos
query { investments { id name type amount currentValue profitability } }

### Metas
query { goals { id name targetAmount currentAmount icon color } }

## Mutations

### Autenticação
mutation { register(email: "user@email.com", password: "123456", name: "User") { id name } }
mutation { login(email: "user@email.com", password: "123456") }

### Transações
mutation { createTransaction(description: "Salary", amount: 5000, type: "income", category: "Salary", paymentMethod: "pix") { id } }
mutation { deleteTransaction(id: "uuid") }

### Investimentos
mutation { createInvestment(name: "S&P 500", type: "stock", amount: 5000, currentValue: 5500, profitability: 10) { id } }
mutation { deleteInvestment(id: "uuid") }

### Metas
mutation { createGoal(name: "Car", targetAmount: 30000, icon: "🚗", color: "#6C5DD3") { id } }
mutation { updateGoalAmount(id: "uuid", currentAmount: 15000) { id } }

### Perfil
mutation { updateProfile(name: "New Name", email: "new@email.com") { id } }
mutation { updateAvatar(avatar: "base64...") { id } }
mutation { changePassword(currentPassword: "old", newPassword: "new") }