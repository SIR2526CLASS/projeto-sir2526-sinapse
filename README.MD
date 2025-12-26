# Sinapse

Plataforma colaborativa de estudo que permite a estudantes partilhar dúvidas, respostas e conhecimento académico, com notificações em tempo real.

Projeto desenvolvido no âmbito da unidade curricular de Sistemas de Informação em Rede.

---

## Funcionalidades (MVP)

TODO

---

## Tecnologias

- Frontend: React + Vite
- Backend: Node.js + Express
- Base de dados: MongoDB Atlas
- Realtime: Socket.IO

---

## Estrutura do Projeto

```text
sinapse/
  backend/    # API + Socket.IO
  frontend/   # React (Vite)
```

---

## Requisitos

- Node.js >= 18
- npm
- Conta MongoDB Atlas (cluster gratuito)

---

## Configuração

### 1. Clonar o repositório

```bash
git clone https://github.com/SIR2526CLASS/projeto-sir2526-sinapse
cd sinapse
```

### 2. Instalar dependências

```bash
npm run install:all
```

### 3. Variáveis de ambiente

Criar os ficheiros `.env` a partir dos exemplos:

**backend/.env**

```env
PORT=4000
MONGODB_URI=
JWT_SECRET=
CLIENT_ORIGIN=http://localhost:5173
```

**frontend/.env**

```env
VITE_API_URL=http://localhost:4000
```

---

## Executar em modo de desenvolvimento

```bash
npm run dev
```

- Frontend: [http://localhost:5173](http://localhost:5173)
- Backend/API: [http://localhost:4000](http://localhost:4000)

---

## Notas para Revisão por Pares

TODO

---

## Equipa

- Bruno Cadilha - 29136
- José Machado - 31507
- Tiago Rodrigues - 29985
