# Backend API - Spring Boot

API REST completa desenvolvida com Java 17, Spring Boot 3.5+, Spring Security, JWT e MySQL.

## 🏗️ Arquitetura

A aplicação segue uma arquitetura em camadas bem definida:

```
src/main/java/com/app/backend/
├── config/          # Configurações (Security, JPA, etc.)
├── controller/      # Controllers REST
├── service/         # Lógica de negócio
├── repository/      # Interfaces JPA Repository
├── model/           # Entidades JPA
├── dto/             # Data Transfer Objects
│   ├── request/     # DTOs de requisição
│   └── response/    # DTOs de resposta
├── exception/       # Tratamento de exceções
├── security/        # Componentes de segurança
└── util/            # Utilitários
```

## 🚀 Tecnologias

- **Java 17**
- **Spring Boot 3.5.7**
- **Spring Security** - Autenticação e autorização
- **JWT (JSON Web Token)** - Autenticação stateless
- **Spring Data JPA** - Persistência de dados
- **MySQL** - Banco de dados
- **Lombok** - Redução de boilerplate
- **Bean Validation** - Validação de dados

## 📋 Pré-requisitos

- Java 17 ou superior
- Maven 3.6+
- MySQL 8.0+
- IDE (IntelliJ IDEA, Eclipse, VS Code)

## ⚙️ Configuração

### 1. Banco de Dados

Crie um banco de dados MySQL:

```sql
CREATE DATABASE backend_db;
```

### 2. Configuração da Aplicação

Edite o arquivo `src/main/resources/application.properties` com suas credenciais do MySQL:

```properties
spring.datasource.url=jdbc:mysql://localhost:3306/backend_db?createDatabaseIfNotExist=true&useSSL=false&serverTimezone=UTC
spring.datasource.username=seu_usuario
spring.datasource.password=sua_senha
```

### 3. JWT Secret

A chave secreta do JWT está configurada no `application.properties`. Para produção, use uma chave mais segura e armazene-a em variáveis de ambiente.

## 🏃 Executando a Aplicação

### Via Maven

```bash
mvn spring-boot:run
```

### Via IDE

Execute a classe `BackendApplication.java`

A aplicação estará disponível em: `http://localhost:8080`

## 📚 Endpoints da API

### Autenticação

#### Registrar Usuário
```http
POST /api/auth/register
Content-Type: application/json

{
  "name": "João Silva",
  "email": "joao@example.com",
  "password": "senha123"
}
```

**Resposta:**
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "type": "Bearer",
  "id": 1,
  "email": "joao@example.com",
  "name": "João Silva",
  "roles": ["USER"]
}
```

#### Login
```http
POST /api/auth/login
Content-Type: application/json

{
  "email": "joao@example.com",
  "password": "senha123"
}
```

**Resposta:**
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "type": "Bearer",
  "id": 1,
  "email": "joao@example.com",
  "name": "João Silva",
  "roles": ["USER"]
}
```

### Usuários (Requer Autenticação)

#### Listar Todos os Usuários (ADMIN)
```http
GET /api/users
Authorization: Bearer {token}
```

#### Buscar Usuário por ID
```http
GET /api/users/{id}
Authorization: Bearer {token}
```

#### Buscar Usuário por Email (ADMIN)
```http
GET /api/users/email/{email}
Authorization: Bearer {token}
```

#### Deletar Usuário (ADMIN)
```http
DELETE /api/users/{id}
Authorization: Bearer {token}
```

## 🔐 Segurança

### Autenticação JWT

1. Faça login ou registro para obter um token JWT
2. Inclua o token no header de todas as requisições protegidas:
   ```
   Authorization: Bearer {seu_token}
   ```

### Roles

- **USER**: Usuário padrão (criado automaticamente no registro)
- **ADMIN**: Administrador (deve ser criado manualmente no banco)

### Endpoints Públicos

- `POST /api/auth/register` - Registro de usuário
- `POST /api/auth/login` - Login
- `GET /api/public/**` - Endpoints públicos (se configurados)

## 🗄️ Estrutura do Banco de Dados

### Tabela: users
- `id` (BIGINT, PK, AUTO_INCREMENT)
- `email` (VARCHAR(100), UNIQUE, NOT NULL)
- `password` (VARCHAR(255), NOT NULL)
- `name` (VARCHAR(100), NOT NULL)
- `enabled` (BOOLEAN, NOT NULL, DEFAULT TRUE)
- `created_at` (DATETIME, NOT NULL)
- `updated_at` (DATETIME)

### Tabela: roles
- `id` (BIGINT, PK, AUTO_INCREMENT)
- `name` (VARCHAR(50), UNIQUE, NOT NULL)
- `description` (VARCHAR(255))

### Tabela: user_roles (Many-to-Many)
- `user_id` (BIGINT, FK)
- `role_id` (BIGINT, FK)

## 🧪 Testando a API

### Usando cURL

**Registro:**
```bash
curl -X POST http://localhost:8080/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "João Silva",
    "email": "joao@example.com",
    "password": "senha123"
  }'
```

**Login:**
```bash
curl -X POST http://localhost:8080/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "joao@example.com",
    "password": "senha123"
  }'
```

**Listar Usuários (com token):**
```bash
curl -X GET http://localhost:8080/api/users \
  -H "Authorization: Bearer {seu_token}"
```

### Usando Postman

1. Importe a coleção de endpoints
2. Configure a variável de ambiente `token` com o token JWT recebido
3. Use `{{token}}` nos headers de autenticação

## 📝 Boas Práticas Implementadas

- ✅ Arquitetura em camadas (Controller → Service → Repository)
- ✅ DTOs para separação de entidades e dados de transferência
- ✅ Validação de dados com Bean Validation
- ✅ Tratamento global de exceções
- ✅ Autenticação JWT stateless
- ✅ Autorização baseada em roles
- ✅ CORS configurado
- ✅ Senhas criptografadas com BCrypt
- ✅ Logging configurado
- ✅ Código limpo e organizado

## 🔧 Desenvolvimento

### Estrutura de Pacotes

- **model**: Entidades JPA que representam as tabelas do banco
- **dto**: Objetos de transferência de dados (Request/Response)
- **repository**: Interfaces JPA para acesso aos dados
- **service**: Lógica de negócio da aplicação
- **controller**: Endpoints REST da API
- **config**: Configurações do Spring (Security, etc.)
- **security**: Componentes de segurança (filtros, UserDetailsService)
- **exception**: Tratamento de exceções
- **util**: Utilitários (JWT, etc.)

## 📄 Licença

Este projeto está sob a licença MIT.

