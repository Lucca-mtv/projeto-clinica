# projeto-clinica

Projeto de desenvolvimento de um site que simula um software de uma clínica médica.

O sistema tem três tipos de acesso — **paciente**, **médico** e **usuário da clínica** — cada um com sua tela de login e sua área própria.

## Funcionalidades

- Login separado para paciente, médico e usuário da clínica
- Cadastro de médicos, pacientes e especialidades
- Marcação, remarcação e cancelamento de consultas
- Agenda médica com atualização de status da consulta
- Gerenciamento de usuários (ativar/inativar)

## Tecnologias

**Back-end:** AdonisJS 6 + Lucid + MySQL
**Front-end:** React 19 + TypeScript + Vite + Ant Design

## Como rodar

Você precisa ter Node.js e um MySQL rodando.

### Back-end

```bash
cd Back_End
npm install
cp .env.example .env    # preencha as variáveis do banco
node ace generate:key   # gera a APP_KEY
node ace migration:run  # cria as tabelas
npm run dev
```

A API sobe em `http://localhost:3333`.

### Front-end

```bash
cd Front_End
npm install
npm run dev
```

O site sobe em `http://localhost:5173` e consome a API em `http://localhost:3333`.

## Estrutura

```
projeto-clinica/
├── Back_End/    # API em AdonisJS (controllers, models, migrations, rotas)
└── Front_End/   # Interface em React (páginas por tipo de acesso)
```
