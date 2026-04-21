// ============================================================
// LOGIN
// ============================================================

// Usuários do sistema — pode adicionar mais aqui
const USUARIOS = [
  { usuario: 'diretor',    senha: '1234',   nome: 'Diretor(a)' },
  { usuario: 'cantina',   senha: 'cantina', nome: 'Responsável Cantina' },
  { usuario: 'portaria',  senha: 'portaria',nome: 'Responsável Portaria' },
  { usuario: 'admin',     senha: 'admin',   nome: 'Administrador' },
];

// ============================================================
// MENU RESPONSIVO
// ============================================================

function toggleMenu() {
  const links = document.getElementById('nav-links');
  const btn   = document.getElementById('nav-hamburguer');
  links.classList.toggle('aberto');
  btn.classList.toggle('aberto');
}

function fecharMenu() {
  const links = document.getElementById('nav-links');
  const btn   = document.getElementById('nav-hamburguer');
  if (links) links.classList.remove('aberto');
  if (btn)   btn.classList.remove('aberto');
}

// Fechar menu ao clicar fora
document.addEventListener('click', e => {
  const nav = document.querySelector('nav');
  if (nav && !nav.contains(e.target)) fecharMenu();
});

function fazerLogin() {
  const usuario = document.getElementById('login-usuario').value.trim();
  const senha   = document.getElementById('login-senha').value;
  const erro    = document.getElementById('login-erro');

  const user = USUARIOS.find(u => u.usuario === usuario && u.senha === senha);

  if (!user) {
    erro.style.display = 'block';
    document.getElementById('login-senha').value = '';
    document.getElementById('login-senha').focus();
    return;
  }

  erro.style.display = 'none';
  sessionStorage.setItem('cantina_logado', JSON.stringify(user));
  document.getElementById('tela-login').style.display = 'none';
  document.getElementById('app').style.display = 'block';

  // Inicializar app após login
  inicializarApp();
}

function sair() {
  if (!confirm('Deseja sair do sistema?')) return;
  sessionStorage.removeItem('cantina_logado');
  document.getElementById('app').style.display = 'none';
  document.getElementById('tela-login').style.display = 'flex';
  document.getElementById('login-usuario').value = '';
  document.getElementById('login-senha').value = '';
  pararCamera();
  pararCameraEntrada();
}

// Verificar se já está logado ao carregar
window.addEventListener('DOMContentLoaded', () => {
  const logado = sessionStorage.getItem('cantina_logado');
  if (logado) {
    document.getElementById('tela-login').style.display = 'none';
    document.getElementById('app').style.display = 'block';
    inicializarApp();
  }
});

function inicializarApp() {
  document.getElementById('dash-filtro').value = hoje();
  document.getElementById('leit-data').value   = hoje();
  document.getElementById('ag-filtro').value   = hoje();
  document.getElementById('pres-filtro').value = hoje();
  document.getElementById('ent-data').value    = hoje();
  const _hoje2 = new Date();
  const _7dias2 = new Date(); _7dias2.setDate(_hoje2.getDate() - 6);
  document.getElementById('rel-inicio').value = _7dias2.toISOString().split('T')[0];
  document.getElementById('rel-fim').value    = _hoje2.toISOString().split('T')[0];
  renderDash();
  // Gerar QR único da escola
  setTimeout(() => gerarQREscola(), 300);
}

// ============================================================
// BANCO DE DADOS LOCAL (localStorage)
// ============================================================

function salvarDB() {
  localStorage.setItem('cantina_db', JSON.stringify(db));
}

function carregarDB() {
  const raw = localStorage.getItem('cantina_db');
  return raw ? JSON.parse(raw) : null;
}

const DB_INICIAL = {
  alunos: [
    { id: 'ALU001', nome: 'Ana Beatriz Lima',    turma: '5º A', turno: 'Manhã',  restricoes: '',            qr_token: 'qr-alu001-permanente', qr_token_entrada: 'ent-alu001-permanente', ra: '' },
    { id: 'ALU002', nome: 'Carlos Mendes',        turma: '6º B', turno: 'Manhã',  restricoes: 'Sem glúten',  qr_token: 'qr-alu002-permanente' },
    { id: 'ALU003', nome: 'Fernanda Costa',       turma: '5º A', turno: 'Tarde',  restricoes: '',            qr_token: 'qr-alu003-permanente' },
    { id: 'ALU004', nome: 'João Pedro Oliveira',  turma: '7º C', turno: 'Manhã',  restricoes: 'Vegetariano', qr_token: 'qr-alu004-permanente' },
    { id: 'ALU005', nome: 'Mariana Santos',       turma: '6º B', turno: 'Tarde',  restricoes: '',            qr_token: 'qr-alu005-permanente' },
    { id: 'ALU006', nome: 'Rafael Alves',         turma: '7º C', turno: 'Manhã',  restricoes: '',            qr_token: 'qr-alu006-permanente' },
    { id: 'ALU007', nome: 'Sophia Rocha',         turma: '5º B', turno: 'Manhã',  restricoes: 'Sem lactose', qr_token: 'qr-alu007-permanente' },
    { id: 'ALU008', nome: 'Lucas Ferreira',       turma: '6º A', turno: 'Tarde',  restricoes: '',            qr_token: 'qr-alu008-permanente' },
  ],
  // registros: { id, aluno_id, data, refeicao, acao('liberado'|'bloqueado'), hora, responsavel }
  registros: []
};

let db = carregarDB() || JSON.parse(JSON.stringify(DB_INICIAL));

// Migração: garantir qr_token e qr_token_entrada em todos os alunos
let precisaSalvar = false;
db.alunos.forEach(al => {
  if (!al.qr_token) {
    al.qr_token = 'qr-' + al.id + '-' + Math.random().toString(36).slice(2);
    precisaSalvar = true;
  }
  if (!al.qr_token_entrada) {
    al.qr_token_entrada = 'ent-' + al.id + '-' + Math.random().toString(36).slice(2);
    precisaSalvar = true;
  }
});
// Migração: remover campo agendamentos se existir (não usamos mais)
if (db.agendamentos) {
  delete db.agendamentos;
  precisaSalvar = true;
}
if (!db.registros) {
  db.registros = [];
  precisaSalvar = true;
}
if (precisaSalvar) salvarDB();

// ============================================================
// HELPERS
// ============================================================

function iniciais(nome) {
  return nome.split(' ').filter(Boolean).slice(0, 2).map(p => p[0]).join('').toUpperCase();
}

function hoje() {
  return new Date().toISOString().split('T')[0];
}

function uuid() {
  return 'id-' + Math.random().toString(36).slice(2) + Date.now().toString(36);
}

function alerta(idEl, tipo, msg) {
  const el = document.getElementById(idEl);
  el.className = 'alerta alerta-' + (tipo === 'ok' ? 'ok' : 'err');
  el.textContent = msg;
  el.style.display = 'block';
  setTimeout(() => el.style.display = 'none', 4000);
}

function gerarQRCanvas(canvasEl, texto, tamanho = 200) {
  const img = new Image();
  img.crossOrigin = 'anonymous';
  img.onload = () => {
    canvasEl.width = tamanho;
    canvasEl.height = tamanho;
    canvasEl.getContext('2d').drawImage(img, 0, 0, tamanho, tamanho);
  };
  img.onerror = () => {
    canvasEl.width = tamanho;
    canvasEl.height = tamanho;
    const ctx = canvasEl.getContext('2d');
    ctx.fillStyle = '#fff';
    ctx.fillRect(0, 0, tamanho, tamanho);
    ctx.fillStyle = '#1D9E75';
    ctx.font = 'bold 13px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('QR:', tamanho / 2, tamanho / 2 - 10);
    ctx.font = '10px monospace';
    ctx.fillStyle = '#333';
    ctx.fillText(texto.slice(0, 24), tamanho / 2, tamanho / 2 + 10);
  };
  img.src = `https://api.qrserver.com/v1/create-qr-code/?size=${tamanho}x${tamanho}&data=${encodeURIComponent(texto)}`;
}

function fecharModal(id) {
  document.getElementById(id).classList.remove('aberto');
}

// ============================================================
// NAVEGAÇÃO
// ============================================================

function ir(btn) {
  fecharMenu();
  const tela = btn.dataset.tela;
  document.querySelectorAll('.tela').forEach(t => t.classList.remove('ativa'));
  document.querySelectorAll('.tab').forEach(t => t.classList.remove('ativo'));
  document.getElementById('tela-' + tela).classList.add('ativa');
  btn.classList.add('ativo');
  if (tela === 'dashboard')    renderDash();
  if (tela === 'agendamentos') renderAgend();
  if (tela === 'presencas')    renderPresencas();
  if (tela === 'relatorios')   renderRelatorio();
  if (tela === 'rel-presenca') { document.getElementById('rel-pres-data').value = hoje(); renderRelatorioPresenca(); }
  if (tela === 'entrada')      { pararCameraEntrada(); document.getElementById('ent-data').value = hoje(); }
  if (tela === 'alunos')       renderAlunos();
  if (tela !== 'leitor')       pararCamera();
  if (tela !== 'entrada')      pararCameraEntrada();
}

// ============================================================
// DASHBOARD
// ============================================================

function renderDash() {
  const data = document.getElementById('dash-filtro').value;
  document.getElementById('dash-data').textContent = 'Exibindo: ' + data.split('-').reverse().join('/');

  const refsOrdem = ['Lanche manhã', 'Almoço', 'Lanche tarde'];

  // Registros do dia
  const regsDia = db.registros.filter(r => r.data === data);
  const servidos  = regsDia.filter(r => r.acao === 'liberado');
  const bloqueados = regsDia.filter(r => r.acao === 'bloqueado');

  // Total de alunos como base de agendados (todos os alunos são elegíveis a 3 refeições)
  document.getElementById('d-agend').textContent  = db.alunos.length * 3;
  document.getElementById('d-serv').textContent   = servidos.length;
  document.getElementById('d-pend').textContent   = (db.alunos.length * 3) - servidos.length;
  document.getElementById('d-block').textContent  = bloqueados.length;

  const total = db.alunos.length * 3;
  const pct = total ? Math.round(servidos.length / total * 100) : 0;
  document.getElementById('d-pct').textContent      = pct + '%';
  document.getElementById('d-barra').style.width    = pct + '%';
  document.getElementById('d-prog-txt').textContent = servidos.length + ' de ' + total + ' refeições servidas';

  // Tabela por refeição
  const porRef = {};
  refsOrdem.forEach(r => { porRef[r] = { serv: 0, block: 0 }; });
  regsDia.forEach(r => {
    if (!porRef[r.refeicao]) porRef[r.refeicao] = { serv: 0, block: 0 };
    if (r.acao === 'liberado')  porRef[r.refeicao].serv++;
    if (r.acao === 'bloqueado') porRef[r.refeicao].block++;
  });

  document.getElementById('d-turmas').innerHTML = refsOrdem.map(ref => `
    <tr>
      <td><strong>${ref}</strong></td>
      <td>${db.alunos.length}</td>
      <td class="verde">${porRef[ref] ? porRef[ref].serv : 0}</td>
      <td>${porRef[ref] ? db.alunos.length - porRef[ref].serv : db.alunos.length}</td>
    </tr>
  `).join('');

  // Últimas leituras
  const regs = [...regsDia].reverse().slice(0, 15);
  document.getElementById('d-registros').innerHTML = regs.length
    ? regs.map(r => {
        const al  = db.alunos.find(x => x.id === r.aluno_id);
        const cor = r.acao === 'liberado' ? 'verde' : 'vermelho';
        const ic  = r.acao === 'liberado' ? '✓' : '✕';
        const badge = r.acao === 'liberado' ? 'badge-ok' : 'badge-block';
        return `
          <div class="hist-item">
            <div class="hist-icone ${cor}">${ic}</div>
            <div style="flex:1">
              <div class="hist-nome">${al ? al.nome : '?'}</div>
              <div class="hist-sub">${r.refeicao} · ${r.hora || ''}</div>
            </div>
            <span class="badge ${badge}">${r.acao}</span>
          </div>
        `;
      }).join('')
    : '<p class="vazio">Sem leituras nesta data.</p>';
}

// ============================================================
// CÂMERA / LEITOR QR
// ============================================================

let sessao = { lib: 0, blk: 0, hist: [] };
let qrScanner = null;
let cooldown  = false;

function iniciarCamera() {
  if (qrScanner) return;

  // Validar se refeição foi selecionada
  const refeicao = document.getElementById('leit-refeicao').value;
  if (!refeicao) {
    alert('Selecione a refeição antes de ligar a câmera!');
    return;
  }

  mostrarRes('idle', '📷', 'Iniciando câmera...', 'Aguarde permissão do navegador.');
  document.getElementById('btn-iniciar').disabled = true;
  document.getElementById('btn-parar').disabled   = false;

  qrScanner = new Html5Qrcode('qr-reader');

  Html5Qrcode.getCameras().then(cameras => {
    if (!cameras.length) {
      mostrarRes('warn', '⚠️', 'Sem câmera', 'Nenhuma câmera encontrada neste dispositivo.');
      pararCamera();
      return;
    }

    const cam = cameras.find(c => /back|rear|traseira|environment/i.test(c.label))
              || cameras[cameras.length - 1];

    qrScanner.start(
      cam.id,
      { fps: 10, qrbox: { width: 220, height: 220 }, aspectRatio: 1.0 },
      onQRLido,
      () => {}
    )
    .then(() => mostrarRes('idle', '📷', 'Câmera ativa', 'Aponte para o QR Code do aluno'))
    .catch(() => { mostrarRes('warn', '⚠️', 'Erro', 'Não foi possível acessar a câmera.'); pararCamera(); });

  }).catch(() => {
    mostrarRes('warn', '⚠️', 'Permissão negada', 'Permita o acesso à câmera no navegador.');
    pararCamera();
  });
}

function pararCamera() {
  if (qrScanner) {
    qrScanner.stop().catch(() => {});
    qrScanner.clear();
    qrScanner = null;
  }
  document.getElementById('btn-iniciar').disabled = false;
  document.getElementById('btn-parar').disabled   = true;
  cooldown = false;
  mostrarRes('idle', '📷', 'Câmera desligada', 'Clique em "Ligar câmera" para começar');
}

function onQRLido(token) {
  if (cooldown) return;
  cooldown = true;
  setTimeout(() => { cooldown = false; }, 2500);

  const resp     = document.getElementById('leit-resp').value.trim() || 'Responsável';
  const refeicao = document.getElementById('leit-refeicao').value;
  const data     = document.getElementById('leit-data').value || hoje();
  const hora     = new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });

  // 1. Identificar aluno pelo QR permanente
  const al = db.alunos.find(a => a.qr_token === token);
  if (!al) {
    mostrarRes('warn', '❓', 'QR inválido', 'Código não encontrado no sistema.');
    return;
  }

  // 2. Verificar se já passou nessa refeição nesse dia
  const jaUsou = db.registros.find(r =>
    r.aluno_id === al.id &&
    r.data     === data  &&
    r.refeicao === refeicao &&
    r.acao     === 'liberado'
  );

  if (jaUsou) {
    // BLOQUEADO — já recebeu essa refeição hoje
    db.registros.push({
      id: uuid(), aluno_id: al.id, data, refeicao,
      acao: 'bloqueado', hora, responsavel: resp
    });
    salvarDB();
    sessao.blk++;
    sessao.hist.unshift({ acao: 'bloqueado', nome: al.nome, refeicao, hora });
    mostrarRes('block', '🚫', al.nome,
      'JÁ RECEBEU · ' + refeicao + ' · ' + al.turma + ' · Passou às ' + jaUsou.hora);

  } else {
    // LIBERADO — primeira vez nessa refeição hoje
    db.registros.push({
      id: uuid(), aluno_id: al.id, data, refeicao,
      acao: 'liberado', hora, responsavel: resp
    });
    salvarDB();
    sessao.lib++;
    sessao.hist.unshift({ acao: 'liberado', nome: al.nome, refeicao, hora });
    mostrarRes('ok', '✅', al.nome,
      al.turma + ' · ' + refeicao + ' · ' + hora +
      (al.restricoes ? ' · ⚠️ ' + al.restricoes : ''));
  }

  // Atualizar contadores da sessão
  document.getElementById('sess-lib').textContent = sessao.lib;
  document.getElementById('sess-blk').textContent = sessao.blk;
  document.getElementById('sess-tot').textContent = sessao.lib + sessao.blk;

  // Atualizar histórico
  document.getElementById('leit-hist').innerHTML = sessao.hist.slice(0, 12).map(h => {
    const cor   = h.acao === 'liberado' ? 'verde' : 'vermelho';
    const ic    = h.acao === 'liberado' ? '✓' : '✕';
    const badge = h.acao === 'liberado' ? 'badge-ok' : 'badge-block';
    return `
      <div class="hist-item">
        <div class="hist-icone ${cor}">${ic}</div>
        <div style="flex:1">
          <div class="hist-nome">${h.nome}</div>
          <div class="hist-sub">${h.refeicao} · ${h.hora}</div>
        </div>
        <span class="badge ${badge}">${h.acao}</span>
      </div>
    `;
  }).join('');
}

function mostrarRes(tipo, icone, nome, sub) {
  const el = document.getElementById('leit-resultado');
  const classes = { ok: 'res-ok', block: 'res-block', warn: 'res-warn', idle: 'res-idle' };
  el.className = 'resultado ' + (classes[tipo] || 'res-idle');
  el.innerHTML = `
    <div class="res-icon">${icone}</div>
    <div class="res-nome">${nome}</div>
    <div class="res-sub">${sub}</div>
  `;
}

// ============================================================
// ALUNOS
// ============================================================

function renderAlunos() {
  const busca = (document.getElementById('al-busca').value || '').toLowerCase();
  const lista = db.alunos.filter(a =>
    a.nome.toLowerCase().includes(busca) || a.turma.toLowerCase().includes(busca)
  );

  const tbody = document.getElementById('al-corpo');

  if (!lista.length) {
    tbody.innerHTML = '<tr><td colspan="5" class="vazio">Nenhum aluno encontrado.</td></tr>';
    return;
  }

  tbody.innerHTML = lista.map(a => `
    <tr>
      <td>
        <div class="aluno-info">
          <div class="avatar">${iniciais(a.nome)}</div>
          <div>
            <div class="aluno-nome">${a.nome}</div>
            <div class="aluno-id">ID: ${a.id}${a.ra ? ' · RA: ' + a.ra : ''}</div>
          </div>
        </div>
      </td>
      <td>${a.turma}</td>
      <td><span class="badge badge-info">${a.turno}</span></td>
      <td style="font-size:12px;color:${a.restricoes ? 'var(--amarelo)' : 'var(--texto3)'};">
        ${a.restricoes || '—'}
      </td>
      <td>
        <div class="acoes-tabela">
          <button class="btn btn-verde btn-sm" onclick="verQRAluno('${a.id}')">Ver QR</button>
          <button class="btn btn-red btn-sm" onclick="removerAluno('${a.id}', '${a.nome.replace(/'/g, "\\'")}')">Remover</button>
        </div>
      </td>
    </tr>
  `).join('');
}

function verQRAluno(id, tipo) {
  const al = db.alunos.find(a => a.id === id);
  if (!al) return;

  const ehEntrada = tipo === 'entrada';
  const token = ehEntrada ? al.qr_token_entrada : al.qr_token;
  const label = ehEntrada
    ? '🏫 QR de ENTRADA — Portaria · Agenda refeições automaticamente'
    : '🍽️ QR de CANTINA — Lanche manhã, Almoço e Lanche tarde';

  document.getElementById('qr-titulo').textContent    = al.nome;
  document.getElementById('qr-info').textContent      = al.turma + ' · ' + al.turno;
  document.getElementById('qr-validade-txt').textContent = '🟢 ' + label + ' · Permanente · Todos os dias';
  gerarQRCanvas(document.getElementById('qr-canvas'), token, 200);
  document.getElementById('modal-qr').classList.add('aberto');
}

function abrirModalAluno() {
  document.getElementById('al-nome').value  = '';
  document.getElementById('al-turma').value = '';
  document.getElementById('al-rest').value  = '';
  document.getElementById('al-ra').value    = '';
  document.getElementById('modal-aluno').classList.add('aberto');
  setTimeout(() => document.getElementById('al-nome').focus(), 100);
}

function salvarAluno() {
  const nome  = document.getElementById('al-nome').value.trim();
  const turma = document.getElementById('al-turma').value.trim();
  const turno = document.getElementById('al-turno').value;
  const rest  = document.getElementById('al-rest').value.trim();

  if (!nome || !turma) {
    alerta('al-alerta', 'err', 'Nome e turma são obrigatórios.');
    return;
  }

  const ra = document.getElementById('al-ra').value.trim();
  const novoId = 'ALU' + Date.now();
  const novoAluno = { id: novoId, nome, turma, turno, restricoes: rest, qr_token: uuid(), qr_token_entrada: uuid(), ra };
  db.alunos.push(novoAluno);
  salvarDB();
  fecharModal('modal-aluno');
  alerta('al-alerta', 'ok', '"' + nome + '" cadastrado! Imprima os 2 QR Codes abaixo.');
  renderAlunos();
  // Mostrar QR da cantina primeiro
  setTimeout(() => verQRAluno(novoAluno.id, 'cantina'), 300);
}

function removerAluno(id, nome) {
  if (!confirm('Remover "' + nome + '"? Esta ação não pode ser desfeita.')) return;
  db.alunos = db.alunos.filter(a => a.id !== id);
  salvarDB();
  alerta('al-alerta', 'ok', '"' + nome + '" removido.');
  renderAlunos();
}

// ============================================================
// IMPRIMIR QR
// ============================================================

function imprimirQR() {
  const canvas   = document.getElementById('qr-canvas');
  const titulo   = document.getElementById('qr-titulo').textContent;
  const info     = document.getElementById('qr-info').textContent;
  const validade = document.getElementById('qr-validade-txt').textContent;
  const win = window.open('', '_blank');
  win.document.write(`
    <html>
    <head>
      <title>QR Code — ${titulo}</title>
      <style>
        body { font-family: sans-serif; text-align: center; padding: 40px; }
        img  { width: 220px; height: 220px; margin: 16px 0; display:block; margin: 12px auto; }
        h2   { margin-bottom: 4px; font-size: 20px; }
        .sub { color: #555; font-size: 13px; margin-bottom: 4px; }
        .tag { font-size: 12px; font-weight: bold; margin-top: 8px; padding: 6px 12px; border-radius: 6px; display:inline-block; }
        .tag-cantina { color: #085041; background: #E1F5EE; }
        .tag-entrada { color: #1a3a6b; background: #E6F1FB; }
      </style>
    </head>
    <body>
      <h2>${titulo}</h2>
      <p class="sub">${info}</p>
      <img src="${canvas.toDataURL()}">
      <p class="tag ${validade.includes('CANTINA') ? 'tag-cantina' : 'tag-entrada'}">${validade}</p>
    </body>
    </html>
  `);
  win.print();
}

// ============================================================
// INICIALIZAÇÃO
// ============================================================

document.getElementById('dash-filtro').value = hoje();
document.getElementById('leit-data').value   = hoje();
document.getElementById('ag-filtro').value   = hoje();
document.getElementById('pres-filtro').value = hoje();
document.getElementById('ent-data').value   = hoje();
// Relatório: últimos 7 dias por padrão
const _hoje = new Date();
const _7dias = new Date(); _7dias.setDate(_hoje.getDate() - 6);
document.getElementById('rel-inicio').value = _7dias.toISOString().split('T')[0];
document.getElementById('rel-fim').value    = _hoje.toISOString().split('T')[0];

renderDash();

// ============================================================
// AGENDAMENTOS (controle de presença — sem QR)
// ============================================================

function renderAgend() {
  const data = document.getElementById('ag-filtro').value;
  const ref  = document.getElementById('ag-ref-filtro').value;

  if (!db.agendamentos) db.agendamentos = [];

  let lista = db.agendamentos.filter(a => a.data === data);
  if (ref) lista = lista.filter(a => a.refeicao === ref);

  document.getElementById('ag-contador').textContent = lista.length + ' agendamento(s)';

  // Resumo por refeição
  const refs = ['Lanche manhã', 'Almoço', 'Lanche tarde'];
  const agsDia = db.agendamentos.filter(a => a.data === data);
  document.getElementById('ag-resumo').innerHTML = refs.map(r => {
    const qtd = agsDia.filter(a => a.refeicao === r).length;
    return `<div class="stat">
      <div class="stat-val">${qtd}</div>
      <div class="stat-label">${r}</div>
    </div>`;
  }).join('');

  const tbody = document.getElementById('ag-corpo');
  if (!lista.length) {
    tbody.innerHTML = '<tr><td colspan="5" class="vazio">Nenhum agendamento para este período.</td></tr>';
    return;
  }

  tbody.innerHTML = lista.map(a => {
    const al = db.alunos.find(x => x.id === a.aluno_id);
    if (!al) return '';
    // Verificar se o aluno já foi servido nessa refeição nesse dia
    const servido = db.registros.find(r =>
      r.aluno_id === al.id && r.data === data && r.refeicao === a.refeicao && r.acao === 'liberado'
    );
    const badge = servido
      ? '<span class="badge badge-ok">Servido</span>'
      : '<span class="badge badge-pend">Pendente</span>';
    return `
      <tr>
        <td>
          <div class="aluno-info">
            <div class="avatar">${iniciais(al.nome)}</div>
            <div>
              <div class="aluno-nome">${al.nome}</div>
              ${al.restricoes ? `<div class="aluno-rest">${al.restricoes}</div>` : ''}
            </div>
          </div>
        </td>
        <td>${al.turma}</td>
        <td>${a.refeicao}</td>
        <td>${badge}</td>
        <td>
          <button class="btn btn-red btn-sm" onclick="removerAgend('${a.id}')">Remover</button>
        </td>
      </tr>
    `;
  }).join('');
}

function gerarLote() {
  const data = document.getElementById('ag-filtro').value;
  const ref  = document.getElementById('ag-ref-filtro').value || 'Almoço';
  if (!db.agendamentos) db.agendamentos = [];

  let criados = 0;
  db.alunos.forEach(al => {
    const existe = db.agendamentos.find(a =>
      a.aluno_id === al.id && a.data === data && a.refeicao === ref
    );
    if (!existe) {
      db.agendamentos.push({ id: uuid(), aluno_id: al.id, data, refeicao: ref });
      criados++;
    }
  });
  salvarDB();
  alerta('ag-alerta', 'ok', criados + ' agendamentos criados para ' + ref + '!');
  renderAgend();
}

function abrirModalAgend() {
  if (!db.agendamentos) db.agendamentos = [];
  const sel = document.getElementById('ag-sel-aluno');
  sel.innerHTML = '<option value="">Selecione...</option>';
  db.alunos.forEach(a => {
    sel.innerHTML += `<option value="${a.id}">${a.nome} — ${a.turma}</option>`;
  });
  document.getElementById('ag-data').value = document.getElementById('ag-filtro').value || hoje();
  document.getElementById('modal-agend').classList.add('aberto');
}

function salvarAgend() {
  if (!db.agendamentos) db.agendamentos = [];
  const aluno_id = document.getElementById('ag-sel-aluno').value;
  const data     = document.getElementById('ag-data').value;
  const refeicao = document.getElementById('ag-ref').value;

  if (!aluno_id || !data) {
    alerta('ag-alerta', 'err', 'Selecione um aluno e uma data.');
    return;
  }

  const existe = db.agendamentos.find(a =>
    a.aluno_id === aluno_id && a.data === data && a.refeicao === refeicao
  );
  if (existe) {
    alerta('ag-alerta', 'err', 'Este aluno já tem agendamento para esta refeição neste dia.');
    return;
  }

  db.agendamentos.push({ id: uuid(), aluno_id, data, refeicao });
  salvarDB();
  fecharModal('modal-agend');
  alerta('ag-alerta', 'ok', 'Agendamento criado!');
  renderAgend();
}

function removerAgend(id) {
  if (!confirm('Remover este agendamento?')) return;
  db.agendamentos = db.agendamentos.filter(a => a.id !== id);
  salvarDB();
  renderAgend();
}

// ============================================================
// PRESENÇAS — controle de faltas e alunos que não comeram
// ============================================================

// db.faltas = [{ id, aluno_id, data }]
if (!db.faltas) { db.faltas = []; salvarDB(); }

function renderPresencas() {
  const data    = document.getElementById('pres-filtro').value || hoje();
  const ref     = document.getElementById('pres-ref-filtro').value;
  const busca   = (document.getElementById('pres-busca').value || '').toLowerCase();

  if (!db.faltas) db.faltas = [];

  // IDs dos alunos que faltaram nesse dia
  const faltasHoje = db.faltas.filter(f => f.data === data).map(f => f.aluno_id);

  let lista = db.alunos.filter(a =>
    a.nome.toLowerCase().includes(busca) || a.turma.toLowerCase().includes(busca)
  );

  // Contadores
  const totalAlunos  = db.alunos.length;
  const totalFaltas  = db.faltas.filter(f => f.data === data).length;
  const presentes    = totalAlunos - totalFaltas;

  // Presentes que ainda não comeram nessa refeição hoje
  const naoComeram = db.alunos.filter(al => {
    const faltou  = faltasHoje.includes(al.id);
    const comeu   = db.registros.find(r =>
      r.aluno_id === al.id && r.data === data && r.refeicao === ref && r.acao === 'liberado'
    );
    return !faltou && !comeu;
  }).length;

  document.getElementById('pres-presentes').textContent  = presentes;
  document.getElementById('pres-faltaram').textContent   = totalFaltas;
  document.getElementById('pres-nao-comeram').textContent = naoComeram;

  const tbody = document.getElementById('pres-corpo');

  tbody.innerHTML = lista.map(al => {
    const faltou = faltasHoje.includes(al.id);
    const comeu  = db.registros.find(r =>
      r.aluno_id === al.id && r.data === data && r.refeicao === ref && r.acao === 'liberado'
    );

    let situacaoBadge, refBadge, botao;

    if (faltou) {
      situacaoBadge = '<span class="badge badge-block">Faltou</span>';
      refBadge      = '<span class="badge badge-pend">—</span>';
      botao         = `<button class="btn btn-verde btn-sm" onclick="marcarPresente('${al.id}')">Marcar presente</button>`;
    } else if (comeu) {
      situacaoBadge = '<span class="badge badge-ok">Presente</span>';
      refBadge      = `<span class="badge badge-ok">Comeu às ${comeu.hora}</span>`;
      botao         = `<button class="btn btn-red btn-sm" onclick="marcarFalta('${al.id}')">Marcar falta</button>`;
    } else {
      situacaoBadge = '<span class="badge badge-ok">Presente</span>';
      refBadge      = '<span class="badge badge-warn">Não comeu ainda</span>';
      botao         = `<button class="btn btn-red btn-sm" onclick="marcarFalta('${al.id}')">Marcar falta</button>`;
    }

    return `
      <tr>
        <td>
          <div class="aluno-info">
            <div class="avatar" style="${faltou ? 'background:var(--vermelho-claro);color:var(--vermelho)' : ''}">${iniciais(al.nome)}</div>
            <div>
              <div class="aluno-nome">${al.nome}</div>
              <div class="aluno-id">ID: ${al.id}</div>
            </div>
          </div>
        </td>
        <td>${al.turma}</td>
        <td><span class="badge badge-info">${al.turno}</span></td>
        <td>${situacaoBadge}</td>
        <td>${refBadge}</td>
        <td>${botao}</td>
      </tr>
    `;
  }).join('');

  // Atualizar agendamentos automaticamente: remover agend de quem faltou, criar para quem está presente
  sincronizarAgendamentos(data, ref, faltasHoje);
}

function sincronizarAgendamentos(data, ref, faltasHoje) {
  if (!db.agendamentos) db.agendamentos = [];

  db.alunos.forEach(al => {
    const faltou = faltasHoje.includes(al.id);
    const agIdx  = db.agendamentos.findIndex(a =>
      a.aluno_id === al.id && a.data === data && a.refeicao === ref
    );

    if (faltou && agIdx !== -1) {
      // Remove agendamento de quem faltou
      db.agendamentos.splice(agIdx, 1);
    } else if (!faltou && agIdx === -1) {
      // Cria agendamento para quem está presente
      db.agendamentos.push({ id: uuid(), aluno_id: al.id, data, refeicao: ref });
    }
  });

  salvarDB();
}

function marcarFalta(aluno_id) {
  const data = document.getElementById('pres-filtro').value || hoje();
  if (!db.faltas) db.faltas = [];

  const jaExiste = db.faltas.find(f => f.aluno_id === aluno_id && f.data === data);
  if (!jaExiste) {
    db.faltas.push({ id: uuid(), aluno_id, data });
    salvarDB();
  }
  renderPresencas();
}

function marcarPresente(aluno_id) {
  const data = document.getElementById('pres-filtro').value || hoje();
  if (!db.faltas) db.faltas = [];

  db.faltas = db.faltas.filter(f => !(f.aluno_id === aluno_id && f.data === data));
  salvarDB();
  renderPresencas();
}

function marcarTodosPresentes() {
  const data = document.getElementById('pres-filtro').value || hoje();
  if (!db.faltas) db.faltas = [];

  db.faltas = db.faltas.filter(f => f.data !== data);
  salvarDB();
  renderPresencas();
}

// ============================================================
// LEITOR DE ENTRADA — portaria com carteirinha (RA)
// ============================================================

let entScanner  = null;
let entCooldown = false;
let entSessao   = { ok: 0, err: 0, hist: [] };

function iniciarCameraEntrada() {
  if (entScanner) return;

  mostrarResEntrada('idle', '🏫', 'Iniciando câmera...', 'Aguarde permissão do navegador.');
  document.getElementById('ent-btn-iniciar').disabled = true;
  document.getElementById('ent-btn-parar').disabled   = false;

  entScanner = new Html5Qrcode('ent-qr-reader');

  Html5Qrcode.getCameras().then(cameras => {
    if (!cameras.length) {
      mostrarResEntrada('warn', '⚠️', 'Sem câmera', 'Nenhuma câmera encontrada.');
      pararCameraEntrada();
      return;
    }

    const cam = cameras.find(c => /back|rear|traseira|environment/i.test(c.label))
              || cameras[cameras.length - 1];

    entScanner.start(
      cam.id,
      { fps: 10, qrbox: { width: 220, height: 220 }, aspectRatio: 1.0 },
      onCarteirinhaLida,
      () => {}
    )
    .then(() => mostrarResEntrada('idle', '📷', 'Câmera ativa', 'Aponte para a carteirinha do aluno'))
    .catch(() => { mostrarResEntrada('warn', '⚠️', 'Erro', 'Não foi possível acessar a câmera.'); pararCameraEntrada(); });

  }).catch(() => {
    mostrarResEntrada('warn', '⚠️', 'Permissão negada', 'Permita o acesso à câmera no navegador.');
    pararCameraEntrada();
  });
}

function pararCameraEntrada() {
  if (entScanner) {
    entScanner.stop().catch(() => {});
    entScanner.clear();
    entScanner = null;
  }
  const btnI = document.getElementById('ent-btn-iniciar');
  const btnP = document.getElementById('ent-btn-parar');
  if (btnI) btnI.disabled = false;
  if (btnP) btnP.disabled = true;
  entCooldown = false;
  mostrarResEntrada('idle', '🏫', 'Câmera desligada', 'Clique em "Ligar câmera" para começar');
}

function onCarteirinhaLida(ra) {
  if (entCooldown) return;
  entCooldown = true;
  setTimeout(() => { entCooldown = false; }, 2500);

  const data = document.getElementById('ent-data').value || hoje();
  const hora = new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });

  // Buscar aluno pelo QR de ENTRADA ou pelo RA da carteirinha
  const al = db.alunos.find(a => a.qr_token_entrada === ra.trim() || (a.ra && a.ra === ra.trim()));

  if (!al) {
    entSessao.err++;
    entSessao.hist.unshift({ ok: false, nome: 'Não reconhecido', sub: ra, hora });
    mostrarResEntrada('warn', '❓', 'QR não reconhecido',
      'Código "' + ra + '" não está cadastrado no sistema.');
    atualizarSessaoEntrada();
    return;
  }

  // Verificar se já entrou hoje
  const jaEntrou = db.faltas
    ? !db.faltas.find(f => f.aluno_id === al.id && f.data === data)
    : true;

  // Remover falta caso exista (aluno está chegando)
  if (!db.faltas) db.faltas = [];
  db.faltas = db.faltas.filter(f => !(f.aluno_id === al.id && f.data === data));

  // Agendar refeições marcadas nos checkboxes
  if (!db.agendamentos) db.agendamentos = [];
  const refs = [];
  if (document.getElementById('ent-ref-manha').checked)  refs.push('Lanche manhã');
  if (document.getElementById('ent-ref-almoco').checked) refs.push('Almoço');
  if (document.getElementById('ent-ref-tarde').checked)  refs.push('Lanche tarde');

  refs.forEach(ref => {
    const existe = db.agendamentos.find(a =>
      a.aluno_id === al.id && a.data === data && a.refeicao === ref
    );
    if (!existe) {
      db.agendamentos.push({ id: uuid(), aluno_id: al.id, data, refeicao: ref });
    }
  });

  salvarDB();
  entSessao.ok++;
  entSessao.hist.unshift({ ok: true, nome: al.nome, sub: al.turma + ' · ' + refs.join(', '), hora });

  mostrarResEntrada('ok', '✅', al.nome,
    al.turma + ' · ' + al.turno + ' · Entrada às ' + hora +
    (al.restricoes ? ' · ⚠️ ' + al.restricoes : '') +
    '\nRefeições agendadas: ' + refs.join(', '));

  atualizarSessaoEntrada();
}

function atualizarSessaoEntrada() {
  document.getElementById('ent-sess-ok').textContent  = entSessao.ok;
  document.getElementById('ent-sess-err').textContent = entSessao.err;

  document.getElementById('ent-hist').innerHTML = entSessao.hist.slice(0, 12).map(h => `
    <div class="hist-item">
      <div class="hist-icone ${h.ok ? 'verde' : 'vermelho'}">${h.ok ? '✓' : '✕'}</div>
      <div style="flex:1">
        <div class="hist-nome">${h.nome}</div>
        <div class="hist-sub">${h.sub} · ${h.hora}</div>
      </div>
      <span class="badge ${h.ok ? 'badge-ok' : 'badge-block'}">${h.ok ? 'entrou' : 'inválido'}</span>
    </div>
  `).join('');
}

function mostrarResEntrada(tipo, icone, nome, sub) {
  const el = document.getElementById('ent-resultado');
  if (!el) return;
  const classes = { ok: 'res-ok', block: 'res-block', warn: 'res-warn', idle: 'res-idle' };
  el.className = 'resultado ' + (classes[tipo] || 'res-idle');
  el.innerHTML = `
    <div class="res-icon">${icone}</div>
    <div class="res-nome">${nome}</div>
    <div class="res-sub">${sub}</div>
  `;
}

// ============================================================
// 1. EDITAR ALUNO
// ============================================================

function editarAluno(id) {
  const al = db.alunos.find(a => a.id === id);
  if (!al) return;
  document.getElementById('edit-al-id').value    = al.id;
  document.getElementById('edit-al-nome').value  = al.nome;
  document.getElementById('edit-al-ra').value    = al.ra || '';
  document.getElementById('edit-al-turma').value = al.turma;
  document.getElementById('edit-al-turno').value = al.turno;
  document.getElementById('edit-al-rest').value  = al.restricoes || '';
  document.getElementById('modal-editar-aluno').classList.add('aberto');
}

function salvarEdicaoAluno() {
  const id    = document.getElementById('edit-al-id').value;
  const nome  = document.getElementById('edit-al-nome').value.trim();
  const ra    = document.getElementById('edit-al-ra').value.trim();
  const turma = document.getElementById('edit-al-turma').value.trim();
  const turno = document.getElementById('edit-al-turno').value;
  const rest  = document.getElementById('edit-al-rest').value.trim();

  if (!nome || !turma) {
    alert('Nome e turma são obrigatórios.');
    return;
  }

  const al = db.alunos.find(a => a.id === id);
  if (!al) return;

  al.nome       = nome;
  al.ra         = ra;
  al.turma      = turma;
  al.turno      = turno;
  al.restricoes = rest;
  if (!al.qr_token_entrada) al.qr_token_entrada = uuid();

  salvarDB();
  fecharModal('modal-editar-aluno');
  alerta('al-alerta', 'ok', '"' + nome + '" atualizado com sucesso!');
  renderAlunos();
}

// ============================================================
// 2. RELATÓRIO DE FALTAS E REFEIÇÕES POR PERÍODO
// ============================================================

function renderRelatorio() {
  const inicio = document.getElementById('rel-inicio').value;
  const fim    = document.getElementById('rel-fim').value;
  const tipo   = document.getElementById('rel-tipo').value;

  if (!inicio || !fim) return;

  // Gerar lista de datas no período
  const datas = [];
  let cur = new Date(inicio + 'T00:00:00');
  const end = new Date(fim + 'T00:00:00');
  while (cur <= end) {
    datas.push(cur.toISOString().split('T')[0]);
    cur.setDate(cur.getDate() + 1);
  }

  // Totais gerais
  const faltasNoPeriodo = (db.faltas || []).filter(f => f.data >= inicio && f.data <= fim);
  const refsNoPeriodo   = db.registros.filter(r => r.data >= inicio && r.data <= fim && r.acao === 'liberado');

  document.getElementById('rel-total-dias').textContent   = datas.length;
  document.getElementById('rel-total-faltas').textContent = faltasNoPeriodo.length;
  document.getElementById('rel-total-ref').textContent    = refsNoPeriodo.length;

  if (tipo === 'faltas') {
    renderRelatorioFaltas(datas, inicio, fim);
  } else {
    renderRelatorioRefeicoes(datas, inicio, fim);
  }
}

function renderRelatorioFaltas(datas, inicio, fim) {
  document.getElementById('rel-titulo-tabela').textContent = 'Faltas por aluno no período';
  document.getElementById('rel-thead').innerHTML = `
    <tr>
      <th>Aluno</th>
      <th>Turma</th>
      <th>Turno</th>
      <th>Total de faltas</th>
      <th>Dias faltados</th>
    </tr>`;

  const faltas = db.faltas || [];

  const rows = db.alunos.map(al => {
    const faltasAl = faltas.filter(f => f.aluno_id === al.id && f.data >= inicio && f.data <= fim);
    const diasFaltados = faltasAl.map(f => f.data.split('-').reverse().join('/')).join(', ') || '—';
    return { al, total: faltasAl.length, diasFaltados };
  }).sort((a, b) => b.total - a.total);

  document.getElementById('rel-corpo').innerHTML = rows.map(({ al, total, diasFaltados }) => {
    const cor = total === 0 ? 'verde' : total >= 3 ? 'vermelho' : 'amarelo';
    return `
      <tr>
        <td>
          <div class="aluno-info">
            <div class="avatar">${iniciais(al.nome)}</div>
            <div><div class="aluno-nome">${al.nome}</div></div>
          </div>
        </td>
        <td>${al.turma}</td>
        <td><span class="badge badge-info">${al.turno}</span></td>
        <td><strong class="${cor}">${total}</strong> falta(s)</td>
        <td style="font-size:11px;color:var(--texto2);max-width:200px;">${diasFaltados}</td>
      </tr>`;
  }).join('');
}

function renderRelatorioRefeicoes(datas, inicio, fim) {
  document.getElementById('rel-titulo-tabela').textContent = 'Refeições servidas por aluno no período';
  document.getElementById('rel-thead').innerHTML = `
    <tr>
      <th>Aluno</th>
      <th>Turma</th>
      <th>☀️ Lanche manhã</th>
      <th>🍛 Almoço</th>
      <th>🌤️ Lanche tarde</th>
      <th>Total</th>
    </tr>`;

  const refs = ['Lanche manhã', 'Almoço', 'Lanche tarde'];

  const rows = db.alunos.map(al => {
    const contagem = {};
    refs.forEach(r => {
      contagem[r] = db.registros.filter(reg =>
        reg.aluno_id === al.id && reg.data >= inicio && reg.data <= fim &&
        reg.refeicao === r && reg.acao === 'liberado'
      ).length;
    });
    const total = refs.reduce((s, r) => s + contagem[r], 0);
    return { al, contagem, total };
  }).sort((a, b) => b.total - a.total);

  document.getElementById('rel-corpo').innerHTML = rows.map(({ al, contagem, total }) => `
    <tr>
      <td>
        <div class="aluno-info">
          <div class="avatar">${iniciais(al.nome)}</div>
          <div><div class="aluno-nome">${al.nome}</div></div>
        </div>
      </td>
      <td>${al.turma}</td>
      <td class="verde">${contagem['Lanche manhã']}</td>
      <td class="verde">${contagem['Almoço']}</td>
      <td class="verde">${contagem['Lanche tarde']}</td>
      <td><strong>${total}</strong></td>
    </tr>`).join('');
}

// ============================================================
// 3. ALERTA VISUAL DE RESTRIÇÃO ALIMENTAR NO LEITOR QR
// ============================================================

// Sobrescreve mostrarRes para adicionar alerta de restrição
const _mostrarResOriginal = mostrarRes;
mostrarRes = function(tipo, icone, nome, sub) {
  _mostrarResOriginal(tipo, icone, nome, sub);

  // Se foi liberado, verificar restrição alimentar
  if (tipo === 'ok') {
    const al = db.alunos.find(a => a.nome === nome);
    if (al && al.restricoes) {
      const el = document.getElementById('leit-resultado');
      el.innerHTML += `
        <div style="
          margin-top: 12px;
          background: var(--amarelo-claro);
          border: 2px solid var(--amarelo);
          border-radius: 8px;
          padding: 10px 14px;
          font-size: 14px;
          font-weight: 700;
          color: var(--amarelo);
        ">
          ⚠️ ATENÇÃO — RESTRIÇÃO ALIMENTAR<br>
          <span style="font-weight:400;font-size:13px;">${al.restricoes}</span>
        </div>`;
    }
  }
};

// ============================================================
// QR ÚNICO DA ESCOLA — portaria
// ============================================================

const QR_TOKEN_ESCOLA = 'ESCOLA-ENTRADA-QR-UNICO-PERMANENTE';

function gerarQREscola() {
  const canvas = document.getElementById('qr-escola-canvas');
  if (!canvas) return;
  gerarQRCanvas(canvas, QR_TOKEN_ESCOLA, 200);
}

function imprimirQREntrada() {
  const canvas = document.getElementById('qr-escola-canvas');
  if (!canvas) return;
  const win = window.open('', '_blank');
  win.document.write(`
    <html><head><title>QR Entrada — Escola</title>
    <style>
      body { font-family: sans-serif; text-align:center; padding:40px; background:#0D1B2A; color:#fff; }
      .box { background:#fff; border-radius:20px; padding:40px; display:inline-block; }
      img  { width:260px; height:260px; display:block; margin:16px auto; }
      h2   { font-size:22px; margin-bottom:6px; color:#0D1B2A; }
      p    { color:#64748B; font-size:13px; }
      .tag { background:#00D68F; color:#fff; padding:8px 18px; border-radius:99px; font-size:12px; font-weight:700; margin-top:12px; display:inline-block; }
    </style></head>
    <body>
      <div class="box">
        <h2>🏫 QR Code de Entrada</h2>
        <p>Fixe este QR na portaria da escola</p>
        <img src="${canvas.toDataURL()}">
        <p>Todos os alunos usam este mesmo QR Code todos os dias</p>
        <div class="tag">✅ QR Permanente · Agendamento automático</div>
      </div>
    </body></html>
  `);
  win.print();
}

// Sobrescrever onCarteirinhaLida para aceitar QR da escola E QR individual
const _onCarteirinhaOriginal = onCarteirinhaLida;
onCarteirinhaLida = function(token) {
  // Se leu o QR único da escola — abre modal para digitar o RA/nome
  if (token === QR_TOKEN_ESCOLA) {
    const ra = prompt('Digite o RA do aluno:');
    if (!ra) return;
    _onCarteirinhaOriginal(ra);
    return;
  }
  _onCarteirinhaOriginal(token);
};

// Função para registrar presença manualmente pelo RA (botão na tela)
function registrarEntradaPorRA() {
  const ra = prompt('Digite o RA do aluno:');
  if (!ra) return;
  onCarteirinhaLida(ra.trim());
}

// Também permitir que o QR único da escola seja lido no leitor de câmera
// já tratado dentro de onCarteirinhaLida acima

// ============================================================
// RELATÓRIO DE PRESENÇA DO DIA
// ============================================================

function gerarRelatorioPresenca() {
  const data = document.getElementById('ent-data').value || hoje();
  document.getElementById('rel-pres-data').value = data;
  renderRelatorioPresenca();
  // Navegar para a tela
  document.querySelectorAll('.tela').forEach(t => t.classList.remove('ativa'));
  document.querySelectorAll('.tab').forEach(t => t.classList.remove('ativo'));
  document.getElementById('tela-rel-presenca').classList.add('ativa');
  const tabPresenca = document.querySelector('[data-tela="rel-presenca"]');
  if (tabPresenca) tabPresenca.classList.add('ativo');
}

function irPara(tela) {
  const btn = document.querySelector('[data-tela="' + tela + '"]');
  if (btn) ir(btn);
}

function renderRelatorioPresenca() {
  const data = document.getElementById('rel-pres-data').value || hoje();
  const dataFormatada = data.split('-').reverse().join('/');

  document.getElementById('rel-pres-subtitulo').textContent =
    'Presença do dia ' + dataFormatada;

  if (!db.faltas) db.faltas = [];
  const faltasHoje = db.faltas.filter(f => f.data === data).map(f => f.aluno_id);

  // Alunos que registraram entrada = não estão na lista de faltas
  const presentes = db.alunos.filter(al => !faltasHoje.includes(al.id));
  const faltaram  = db.alunos.filter(al =>  faltasHoje.includes(al.id));

  document.getElementById('rel-pres-num-ok').textContent    = presentes.length;
  document.getElementById('rel-pres-num-falta').textContent = faltaram.length;

  // Tabela presentes
  const corpoOk = document.getElementById('rel-pres-corpo-ok');
  if (!presentes.length) {
    corpoOk.innerHTML = '<tr><td colspan="4" class="vazio">Nenhum aluno presente registrado.</td></tr>';
  } else {
    corpoOk.innerHTML = presentes.map(al => {
      // Refeições que já comeu hoje
      const refs = ['Lanche manhã','Almoço','Lanche tarde'];
      const badges = refs.map(r => {
        const comeu = db.registros.find(reg =>
          reg.aluno_id === al.id && reg.data === data && reg.refeicao === r && reg.acao === 'liberado'
        );
        return comeu
          ? `<span class="badge badge-ok" style="margin:1px;">${r.split(' ')[0]}</span>`
          : `<span class="badge badge-pend" style="margin:1px;">${r.split(' ')[0]}</span>`;
      }).join('');

      // Hora de entrada
      const entradaReg = db.registros.find(r =>
        r.aluno_id === al.id && r.data === data && r.acao === 'liberado'
      );
      const horaEntrada = entradaReg ? entradaReg.hora : '—';

      return `
        <tr>
          <td>
            <div class="aluno-info">
              <div class="avatar">${iniciais(al.nome)}</div>
              <div><div class="aluno-nome">${al.nome}</div></div>
            </div>
          </td>
          <td>${al.turma}</td>
          <td style="font-size:12px;font-family:'DM Mono',monospace;">${horaEntrada}</td>
          <td>${badges}</td>
        </tr>`;
    }).join('');
  }

  // Tabela faltaram
  const corpoFalta = document.getElementById('rel-pres-corpo-falta');
  if (!faltaram.length) {
    corpoFalta.innerHTML = '<tr><td colspan="3" class="vazio">Nenhuma falta registrada! 🎉</td></tr>';
  } else {
    corpoFalta.innerHTML = faltaram.map(al => `
      <tr>
        <td>
          <div class="aluno-info">
            <div class="avatar" style="background:var(--vermelho-claro);color:var(--vermelho);">${iniciais(al.nome)}</div>
            <div><div class="aluno-nome">${al.nome}</div></div>
          </div>
        </td>
        <td>${al.turma}</td>
        <td><span class="badge badge-info">${al.turno}</span></td>
      </tr>`).join('');
  }
}

// Gerar QR da escola quando a tela de entrada for aberta
const _irOriginal = ir;
ir = function(btn) {
  _irOriginal(btn);
  if (btn.dataset.tela === 'entrada') {
    setTimeout(() => gerarQREscola(), 200);
    document.getElementById('ent-data').value = hoje();
  }
  if (btn.dataset.tela === 'rel-presenca') {
    document.getElementById('rel-pres-data').value = hoje();
    renderRelatorioPresenca();
  }
};
