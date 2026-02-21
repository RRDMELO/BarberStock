# ✂️ BarberStock

> **Projeto pessoal** — sistema de gestão para barbearias, desenvolvido para fins de estudo e uso próprio. Pode receber atualizações e novas funcionalidades no futuro conforme a necessidade.

---

## 📋 Sobre o Projeto

O **BarberStock** é um sistema web completo de gestão para barbearias, cobrindo desde o controle de estoque de produtos até o agendamento de clientes, registro de vendas no caixa e geração de relatórios com exportação em PDF.

O sistema foi desenvolvido com arquitetura **cliente-servidor**, onde o backend expõe uma API REST consumida por um frontend web simples, sem necessidade de frameworks JavaScript complexos.

---

## 🚀 Funcionalidades

| Módulo            | Descrição                                                                       |
| ----------------- | ------------------------------------------------------------------------------- |
| 🔐 **Login**      | Autenticação com usuário e senha via JWT                                        |
| 📊 **Dashboard**  | Resumo do dia: faturamento, agendamentos pendentes, gráficos de pizza e estoque |
| 📦 **Produtos**   | Cadastro e controle de estoque de produtos                                      |
| 👥 **Clientes**   | Cadastro de clientes com nome, telefone e endereço                              |
| 📅 **Agenda**     | Agendamentos com data, hora, serviço, valor e status                            |
| 💰 **Caixa**      | Abertura, registro de vendas com itens e fechamento do caixa                    |
| 📈 **Relatórios** | Faturamento por período, histórico de atendimentos e exportação em PDF          |

---

## 🛠️ Tecnologias Utilizadas

### Backend

| Tecnologia                | Versão | Uso                               |
| ------------------------- | ------ | --------------------------------- |
| **C#**                    | 12     | Linguagem principal do backend    |
| **ASP.NET Core**          | .NET 8 | Framework Web API REST            |
| **Entity Framework Core** | 8.0    | ORM para acesso ao banco de dados |
| **SQL Server**            | 2022   | Banco de dados relacional         |
| **Docker**                | —      | Container do SQL Server           |
| **JWT (JSON Web Token)**  | —      | Autenticação e autorização        |
| **BCrypt.Net**            | 4.0    | Hash seguro de senhas             |
| **Swagger / OpenAPI**     | 6.5    | Documentação da API               |

### Frontend

| Tecnologia               | Versão | Uso                            |
| ------------------------ | ------ | ------------------------------ |
| **HTML5**                | —      | Estrutura das páginas          |
| **CSS3**                 | —      | Estilização customizada        |
| **JavaScript (Vanilla)** | ES2022 | Lógica e consumo da API        |
| **Bootstrap**            | 5.3    | Framework CSS responsivo       |
| **Bootstrap Icons**      | 1.11   | Ícones da interface            |
| **Chart.js**             | 4.4    | Gráficos de pizza no Dashboard |
| **jsPDF**                | 2.5    | Geração de arquivos PDF        |
| **jsPDF-AutoTable**      | 3.8    | Tabelas nos relatórios PDF     |

### Infraestrutura

| Tecnologia                  | Uso                                                        |
| --------------------------- | ---------------------------------------------------------- |
| **Docker Compose**          | Orquestração do banco de dados                             |
| **SQL Server 2022 (Linux)** | Imagem Docker `mcr.microsoft.com/mssql/server:2022-latest` |

---

## 🗂️ Estrutura do Projeto

```
BarberStock/
├── Backend/                        # API REST em ASP.NET Core
│   ├── Controllers/                # Endpoints da API
│   │   ├── AuthController.cs       # Login / JWT
│   │   ├── AgendamentosController  # CRUD de agendamentos
│   │   ├── ClientesController      # CRUD de clientes
│   │   ├── ProdutosController      # CRUD de produtos
│   │   ├── CaixaController         # Caixa: abrir/venda/fechar
│   │   └── RelatoriosController    # Dashboard e relatórios
│   ├── Models/                     # Entidades do banco
│   ├── Data/                       # AppDbContext (EF Core)
│   ├── Migrations/                 # Migrações do banco de dados
│   └── Program.cs                  # Configuração da aplicação
│
├── Frontend/                       # Interface Web (HTML + JS)
│   ├── login.html                  # Tela de login
│   ├── index.html                  # Dashboard
│   ├── agenda.html                 # Agenda
│   ├── clientes.html               # Clientes
│   ├── produtos.html               # Produtos
│   ├── caixa.html                  # Caixa
│   ├── relatorios.html             # Relatórios + PDF
│   ├── css/style.css               # Estilos globais
│   └── js/                         # Scripts por página
│
├── docker-compose.yml              # SQL Server em container
└── README.md
```

## ⚙️ Como Executar

### Pré-requisitos

- [.NET 8 SDK](https://dotnet.microsoft.com/download)
- [Docker Desktop](https://www.docker.com/products/docker-desktop/)

### 1. Iniciar o banco de dados

```bash
docker-compose up -d
```

### 2. Iniciar o backend

```bash
cd Backend
dotnet run --launch-profile http
```

> API disponível em `http://localhost:5000`

### 3. Abrir o frontend

Abra o arquivo `Frontend/login.html` no navegador.

> **Credenciais padrão:** `admin` / `admin123`

---

## 🔮 Atualizações Futuras (Roadmap)

Este é um projeto pessoal em evolução. Algumas melhorias planejadas:

- [ ] Controle de múltiplos usuários / barbeiros com permissões
- [ ] Envio de lembretes de agendamento via WhatsApp / SMS
- [ ] App mobile (PWA ou React Native)
- [ ] Histórico de serviços por cliente
- [ ] Gráficos de evolução mensal / anual
- [ ] Integração com meios de pagamento (PIX, cartão)
- [ ] Backup automático do banco de dados
- [ ] Tema claro/escuro

---

## 📄 Licença

Este projeto está licenciado sob a **MIT License** — veja o arquivo [LICENSE](LICENSE) para detalhes.

```
MIT License — Copyright (c) 2026 BarberStock
```



_Desenvolvido com ☕ e muita dedicação._
