# 📱 SAGEA

**Sistema de Agendamento e Gestão de Entregas**

Sistema completo para agendamento e gestão de entregas, composto por uma API REST desenvolvida em Java Spring Boot e um aplicativo mobile desenvolvido em React Native com Expo.

---

## 🚀 Tecnologias

### Backend
- **Java 17**
- **Spring Boot 3.5.7**
- **Spring Security** - Autenticação e autorização
- **JWT (JSON Web Token)** - Autenticação stateless
- **Spring Data JPA** - Persistência de dados
- **MySQL 8.0** - Banco de dados
- **Maven** - Gerenciamento de dependências
- **Docker** - Containerização

### Frontend (Mobile)
- **React Native 0.81.5**
- **Expo SDK 54**
- **TypeScript 5.9**
- **Expo Router** - Navegação
- **Axios** - Cliente HTTP
- **AsyncStorage** - Armazenamento local
- **React Navigation** - Navegação entre telas

---

## 📁 Estrutura do Projeto

```
SAGEA/
├── backend/                 # API REST (Spring Boot)
│   ├── src/
│   │   └── main/
│   │       ├── java/
│   │       │   └── com/app/backend/
│   │       │       ├── config/          # Configurações
│   │       │       ├── controller/      # Controllers REST
│   │       │       ├── dto/             # Data Transfer Objects
│   │       │       ├── exception/       # Tratamento de exceções
│   │       │       ├── model/           # Entidades JPA
│   │       │       ├── repository/      # Repositórios JPA
│   │       │       ├── security/        # Componentes de segurança
│   │       │       ├── service/         # Lógica de negócio
│   │       │       └── util/            # Utilitários
│   │       └── resources/
│   │           └── application.properties
│   ├── docker-compose.yml
│   └── pom.xml
│
└── my-app/                  # Aplicativo Mobile (React Native/Expo)
    ├── app/                 # Telas (Expo Router)
    ├── components/          # Componentes reutilizáveis
    ├── services/            # Serviços (API, Storage)
    ├── context/             # Context API
    ├── hooks/               # Custom hooks
    └── package.json
```

---

## ⚙️ Pré-requisitos

### Backend
- Java 17 ou superior
- Maven 3.6+
- MySQL 8.0+ (ou Docker)
- IDE (IntelliJ IDEA, Eclipse, VS Code)

### Mobile
- Node.js 18+ e npm
- Expo CLI
- Android Studio (para Android)
- Xcode (para iOS - apenas macOS)

---

## 🔧 Instalação e Configuração

### 1. Clone o repositório

```bash
git clone https://github.com/lucas44993/SAGEA.git
cd SAGEA
```

### 2. Backend

#### Opção A: Usando Docker (Recomendado)

```bash
cd backend

# Configure as variáveis de ambiente
export MYSQL_ROOT_PASSWORD=sua_senha_mysql
export SPRING_DATASOURCE_PASSWORD=sua_senha_mysql
export JWT_SECRET=$(openssl rand -hex 32)

# Inicie os containers
docker-compose up -d
```

#### Opção B: Instalação Manual

1. Crie o banco de dados MySQL:
```sql
CREATE DATABASE backend_db;
```

2. Configure as variáveis de ambiente ou edite `src/main/resources/application.properties`:
```properties
spring.datasource.url=jdbc:mysql://localhost:3306/backend_db
spring.datasource.username=seu_usuario
spring.datasource.password=sua_senha
jwt.secret=sua_chave_secreta_jwt
```

3. Execute a aplicação:
```bash
cd backend
mvn spring-boot:run
```

A API estará disponível em: `http://localhost:8080`

### 3. Mobile App

```bash
cd my-app

# Instale as dependências
npm install

# Configure a URL da API (opcional)
# Edite app.config.ts ou crie um arquivo .env com:
# EXPO_PUBLIC_API_URL=http://localhost:8080/api

# Inicie o servidor de desenvolvimento
npm start
```

Para executar em um dispositivo:
- **Android**: `npm run android`
- **iOS**: `npm run ios`
- **Web**: `npm run web`

---

## 📚 Funcionalidades

### Autenticação
- ✅ Registro de usuários
- ✅ Login com JWT
- ✅ Controle de acesso baseado em roles (USER, ADMIN)
- ✅ Proteção de rotas

### Agendamentos
- ✅ Criar agendamentos
- ✅ Listar agendamentos por data
- ✅ Listar agendamentos por usuário
- ✅ Atualizar status de agendamentos
- ✅ Verificar disponibilidade de horários
- ✅ Controle de capacidade (máximo de 2 agendamentos por horário)

### Gestão de Usuários
- ✅ Listar usuários (ADMIN)
- ✅ Buscar usuário por ID ou email
- ✅ Criar novos usuários (ADMIN)
- ✅ Deletar usuários (ADMIN)

---

## 🔐 Segurança

- Autenticação JWT stateless
- Senhas criptografadas com BCrypt
- CORS configurado
- Validação de dados com Bean Validation
- Tratamento global de exceções
- Proteção contra SQL Injection (JPA)

**⚠️ Importante**: Configure variáveis de ambiente para produção. Nunca commite credenciais no repositório!

---

## 📱 Endpoints da API

### Autenticação
- `POST /api/auth/register` - Registrar novo usuário
- `POST /api/auth/login` - Fazer login
- `GET /api/auth/me` - Obter usuário atual
- `POST /api/auth/logout` - Logout

### Agendamentos
- `POST /api/appointments` - Criar agendamento
- `GET /api/appointments` - Listar todos os agendamentos
- `GET /api/appointments/date/{date}` - Listar por data
- `GET /api/appointments/user/{userId}` - Listar por usuário
- `PATCH /api/appointments/{id}/status` - Atualizar status
- `GET /api/appointments/count` - Contar agendamentos
- `GET /api/appointments/check-full` - Verificar se o dia está completo

### Usuários (Requer autenticação ADMIN)
- `GET /api/users` - Listar todos os usuários
- `GET /api/users/{id}` - Buscar por ID
- `GET /api/users/email/{email}` - Buscar por email
- `DELETE /api/users/{id}` - Deletar usuário

---

## 🗄️ Banco de Dados

### Tabelas Principais

**users**
- `id` (BIGINT, PK)
- `email` (VARCHAR, UNIQUE)
- `password` (VARCHAR)
- `name` (VARCHAR)
- `enabled` (BOOLEAN)
- `created_at`, `updated_at` (DATETIME)

**appointments**
- `id` (BIGINT, PK)
- `user_id` (BIGINT, FK)
- `date` (DATE)
- `time` (VARCHAR)
- `status` (VARCHAR)
- `created_at`, `updated_at` (DATETIME)

**roles**
- `id` (BIGINT, PK)
- `name` (VARCHAR, UNIQUE)
- `description` (VARCHAR)

---

## 🛠️ Desenvolvimento

### Executar testes
```bash
cd backend
mvn test
```

### Build do projeto
```bash
# Backend
cd backend
mvn clean package

# Mobile (Android APK)
cd my-app
npm run android -- --variant release
```

---

## 📝 Licença

Este projeto está sob a licença MIT.

---

## 👤 Autor

**Lucas**

- GitHub: [@lucas44993](https://github.com/lucas44993)

---

## 🤝 Contribuindo

Contribuições são sempre bem-vindas! Sinta-se à vontade para abrir uma issue ou enviar um pull request.

---

## 📞 Suporte

Se você tiver alguma dúvida ou problema, abra uma [issue](https://github.com/lucas44993/SAGEA/issues) no repositório.
