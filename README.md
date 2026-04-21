# 🍽️ Cantina Escolar — Sistema QR

Sistema web de controle de refeições e presenças escolares com QR Code.  
Funciona como **aplicativo instalável** em celular, tablet e computador.

---

## 📁 Arquivos do projeto

| Arquivo | Descrição |
|---|---|
| `index.html` | Página principal do app |
| `style.css` | Estilos e visual |
| `app.js` | Toda a lógica do sistema |
| `manifest.json` | Configuração do app (nome, ícone, cor) |
| `sw.js` | Service Worker — permite uso offline |
| `icon-192.png` | Ícone do app (192x192) |
| `icon-512.png` | Ícone do app (512x512) |

---

## ✅ Funcionalidades

- 🔐 **Login** com usuário e senha
- 📊 **Dashboard** com progresso do dia em tempo real
- 📷 **Leitor QR** para liberar refeições na cantina
- 🏫 **Entrada** — QR individual por aluno para a portaria
- 📅 **Agendamentos** — controle de presença por refeição
- 👥 **Presenças** — marcar faltas e ver quem não comeu
- 📋 **Relatório de Presença** — presentes e faltantes do dia
- 📊 **Relatórios** — faltas e refeições por período
- 👨‍🎓 **Alunos** — cadastro com 2 QR Codes por aluno

---

## 📱 Como instalar no celular

### Android
1. Abra o link do site no **Chrome**
2. Toque em **⋮ → Adicionar à tela inicial**
3. Confirme — o app aparece na tela inicial

### iPhone
1. Abra o link no **Safari**
2. Toque em **⬆️ Compartilhar**
3. Toque em **Adicionar à Tela de Início**

---

## 🔑 Usuários padrão

| Usuário | Senha |
|---|---|
| `admin` | `admin` |
| `diretor` | `1234` |
| `cantina` | `cantina` |
| `portaria` | `portaria` |

> Para alterar, edite o array `USUARIOS` no início do arquivo `app.js`.

---

## 🛠️ Como usar

1. Faça upload de todos os arquivos no GitHub
2. Ative o **GitHub Pages** em Settings → Pages → main
3. Acesse o link gerado e instale como app no celular

---

Desenvolvido para uso em escolas públicas e privadas.
