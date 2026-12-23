/* ==========================================================================
   Finora — Clareza para o seu dinheiro
   Dados de demonstração, cálculos, gráficos SVG, filtros, metas e persistência.
   ========================================================================== */
(function () {
  'use strict';

  const STORAGE_KEY = 'finora.demo.v1';
  const MESES = 6;
  const SALDO_INICIAL = 9800;
  const LIMITE_PADRAO = 7;
  const META_POUPANCA = 20;
  const MESES_CURTOS = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];

  const CATEGORIAS = {
    receita: [
      { nome: 'Salário', icone: 'wallet', bg: '#e1f0e6', fg: '#0e3b2c', bgD: '#1c3a2c', fgD: '#8fe0b4', cor: '#1c6b4a' },
      { nome: 'Freelance', icone: 'laptop', bg: '#e9f4c9', fg: '#435f12', bgD: '#2a3616', fgD: '#c7e36a', cor: '#89a536' },
      { nome: 'Rendimentos', icone: 'trend-up', bg: '#f7ecd2', fg: '#8a651a', bgD: '#3a3018', fgD: '#e6c36a', cor: '#d4a13c' },
      { nome: 'Outros', icone: 'spark', bg: '#eef2f7', fg: '#486581', bgD: '#1c2937', fgD: '#9dc0e0', cor: '#7b93ad' }
    ],
    despesa: [
      { nome: 'Moradia', icone: 'home', bg: '#e1f0e6', fg: '#1d5c44', bgD: '#1c3a2c', fgD: '#8fe0b4', cor: '#15523c' },
      { nome: 'Alimentação', icone: 'cart', bg: '#fbe7df', fg: '#b84a2e', bgD: '#3a2119', fgD: '#f0a086', cor: '#e07a5f' },
      { nome: 'Transporte', icone: 'car', bg: '#e8eef8', fg: '#38659c', bgD: '#1c2a3d', fgD: '#8fb8e6', cor: '#5b8fb9' },
      { nome: 'Lazer', icone: 'game', bg: '#f1e8f6', fg: '#75508c', bgD: '#2c2038', fgD: '#c4a3dc', cor: '#9b7bb0' },
      { nome: 'Saúde', icone: 'heart', bg: '#fbe9ec', fg: '#b0445b', bgD: '#3a2028', fgD: '#eb9cac', cor: '#d56d82' },
      { nome: 'Educação', icone: 'book', bg: '#e8f2f2', fg: '#2d6f70', bgD: '#193232', fgD: '#82c9ca', cor: '#58a3a4' },
      { nome: 'Assinaturas', icone: 'repeat', bg: '#f7ecd2', fg: '#8a651a', bgD: '#372d16', fgD: '#e3c06a', cor: '#d2a24c' },
      { nome: 'Compras', icone: 'bag', bg: '#f0e9df', fg: '#7a5b3c', bgD: '#30261b', fgD: '#d6b08c', cor: '#b68a62' },
      { nome: 'Outros', icone: 'dots', bg: '#eef0ec', fg: '#5c665e', bgD: '#232a25', fgD: '#a3b0a6', cor: '#97a39a' }
    ]
  };

  const ORCAMENTOS = [
    { nome: 'Moradia', limite: 2000 },
    { nome: 'Alimentação', limite: 1000 },
    { nome: 'Transporte', limite: 480 },
    { nome: 'Lazer', limite: 380 },
    { nome: 'Assinaturas', limite: 180 },
    { nome: 'Compras', limite: 500 },
    { nome: 'Saúde', limite: 320 },
    { nome: 'Educação', limite: 280 }
  ];

  const METAS_BASE = [
    {
      id: 'reserva',
      nome: 'Reserva de emergência',
      atual: 7800,
      alvo: 12000,
      prazo: 'Dez 2027',
      icone: 'shield',
      bg: '#e1f0e6',
      fg: '#0e3b2c',
      bgD: '#1c3a2c',
      fgD: '#8fe0b4',
      fill: 'linear-gradient(90deg, #1d5c44, #4a9b75)'
    },
    {
      id: 'notebook',
      nome: 'Notebook novo',
      atual: 3120,
      alvo: 6500,
      prazo: 'Jun 2027',
      icone: 'laptop',
      bg: '#fbe7df',
      fg: '#b84a2e',
      bgD: '#3a2119',
      fgD: '#f0a086',
      fill: 'linear-gradient(90deg, #d75f3f, #ef9a7f)'
    },
    {
      id: 'viagem',
      nome: 'Viagem de férias',
      atual: 1850,
      alvo: 4500,
      prazo: 'Jul 2027',
      icone: 'plane',
      bg: '#eef7d2',
      fg: '#526d1a',
      bgD: '#2a3616',
      fgD: '#c7e36a',
      fill: 'linear-gradient(90deg, #9ebb3d, #d6f26b)'
    }
  ];

  const state = {
    transacoes: [],
    metas: [],
    offset: 0,
    tipo: 'todos',
    busca: '',
    limite: LIMITE_PADRAO,
    lastFocus: null,
    toastTimer: null
  };

  const $ = (sel, root) => (root || document).querySelector(sel);
  const $$ = (sel, root) => Array.from((root || document).querySelectorAll(sel));

  const dom = {
    prevMonth: $('#prevMonth'),
    nextMonth: $('#nextMonth'),
    monthLabel: $('#monthLabel'),
    mobileMenuBtn: $('#mobileMenuBtn'),
    mobileNav: $('#mobileNav'),
    btnNew: $('#btnNew'),
    btnNewMobile: $('#btnNewMobile'),
    btnNewInline: $('#btnNewInline'),
    btnReset: $('#btnReset'),
    navLinks: $$('.nav-link, .mobile-link'),
    totalBalance: $('#totalBalance'),
    balanceDelta: $('#balanceDelta'),
    balanceIn: $('#balanceIn'),
    balanceOut: $('#balanceOut'),
    incomeCount: $('#incomeCount'),
    incomeValue: $('#incomeValue'),
    incomeFoot: $('#incomeFoot'),
    expenseCount: $('#expenseCount'),
    expenseValue: $('#expenseValue'),
    expenseFoot: $('#expenseFoot'),
    resultBadge: $('#resultBadge'),
    monthResult: $('#monthResult'),
    monthResultFoot: $('#monthResultFoot'),
    savingsBadge: $('#savingsBadge'),
    savingsRate: $('#savingsRate'),
    savingsBarFill: $('#savingsBarFill'),
    savingsFoot: $('#savingsFoot'),
    areaChart: $('#areaChart'),
    chartChip: $('#chartChip'),
    donut: $('#donut'),
    donutTotal: $('#donutTotal'),
    donutLegend: $('#donutLegend'),
    donutSub: $('#donutSub'),
    donutInsight: $('#donutInsight'),
    txSub: $('#txSub'),
    txSearch: $('#txSearch'),
    txSearchClear: $('#txSearchClear'),
    typeChips: $('#typeChips'),
    txList: $('#txList'),
    txEmpty: $('#txEmpty'),
    txClearFilters: $('#txClearFilters'),
    txInfo: $('#txInfo'),
    txMore: $('#txMore'),
    goalsChip: $('#goalsChip'),
    goalsList: $('#goalsList'),
    budgetList: $('#budgetList'),
    txOverlay: $('#txOverlay'),
    txModal: $('#txOverlay .modal'),
    txForm: $('#txForm'),
    txClose: $('#txClose'),
    txCancel: $('#txCancel'),
    txDescricao: $('#txDescricao'),
    txValor: $('#txValor'),
    txCategoria: $('#txCategoria'),
    txData: $('#txData'),
    errDescricao: $('#errDescricao'),
    errValor: $('#errValor'),
    errData: $('#errData'),
    toast: $('#toast'),
    themeToggle: $('#themeToggle')
  };

  function temaEscuro() {
    return document.documentElement.dataset.theme === 'dark';
  }

  function atualizarBotaoTema() {
    const escuro = temaEscuro();
    if (dom.themeToggle) {
      dom.themeToggle.setAttribute('aria-pressed', String(escuro));
      dom.themeToggle.setAttribute('aria-label', escuro ? 'Ativar tema claro' : 'Ativar tema escuro');
      dom.themeToggle.setAttribute('title', escuro ? 'Mudar para tema claro' : 'Mudar para tema escuro');
    }
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', escuro ? '#0b1410' : '#f3efe6');
  }

  /* ======================================================================
     Utilidades
     ====================================================================== */
  function escapeHtml(valor) {
    return String(valor == null ? '' : valor)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function icon(nome) {
    return `<svg class="ui-icon" aria-hidden="true"><use href="#i-${nome}"></use></svg>`;
  }

  function pad2(n) {
    return String(n).padStart(2, '0');
  }

  function isoLocal(data) {
    return `${data.getFullYear()}-${pad2(data.getMonth() + 1)}-${pad2(data.getDate())}`;
  }

  function parseIso(iso) {
    const [a, m, d] = iso.split('-').map(Number);
    return new Date(a, m - 1, d);
  }

  function baseDoOffset(offset) {
    const agora = new Date();
    return new Date(agora.getFullYear(), agora.getMonth() - offset, 1);
  }

  function chaveMes(data) {
    return `${data.getFullYear()}-${pad2(data.getMonth() + 1)}`;
  }

  function nomeMes(data) {
    const nome = new Intl.DateTimeFormat('pt-BR', { month: 'long' }).format(data);
    return nome.charAt(0).toUpperCase() + nome.slice(1);
  }

  function formatarMoeda(valor) {
    return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(valor);
  }

  function formatarMoedaInteira(valor) {
    return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 }).format(valor);
  }

  function formatarCompacto(valor) {
    if (Math.abs(valor) >= 100000) {
      const mil = Math.round(valor / 1000);
      return `R$ ${new Intl.NumberFormat('pt-BR').format(mil)} mil`;
    }
    return formatarMoedaInteira(valor);
  }

  function formatarEixo(valor) {
    if (Math.abs(valor) >= 1000) {
      const mil = valor / 1000;
      const texto = Math.abs(mil % 1) < 0.05 ? mil.toFixed(0) : mil.toFixed(1).replace('.', ',');
      return `R$ ${texto} mil`;
    }
    return `R$ ${Math.round(valor)}`;
  }

  function formatarDataCurta(iso) {
    const d = parseIso(iso);
    const agora = new Date();
    if (d.getFullYear() === agora.getFullYear()) {
      const mes = new Intl.DateTimeFormat('pt-BR', { month: 'short' }).format(d).replace('.', '');
      return `${pad2(d.getDate())} ${mes}`;
    }
    return `${pad2(d.getDate())}/${pad2(d.getMonth() + 1)}/${String(d.getFullYear()).slice(-2)}`;
  }

  function normalizarTexto(texto) {
    return String(texto || '')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .trim();
  }

  function plural(n, singular, pluralForm) {
    return n === 1 ? singular : pluralForm;
  }

  function categoriaConfig(tipo, nome) {
    const lista = CATEGORIAS[tipo] || [];
    return lista.find((c) => c.nome === nome) || lista[lista.length - 1];
  }

  /* ======================================================================
     Dados de demonstração
     ====================================================================== */
  function gerarTransacoes() {
    const agora = new Date();
    const lista = [];
    let seq = 0;

    const adicionar = (ano, mes, dia, maxDia, tipo, categoria, descricao, valor) => {
      if (dia > maxDia) return;
      seq += 1;
      lista.push({
        id: `t-${ano}-${pad2(mes)}-${String(seq).padStart(3, '0')}`,
        tipo,
        categoria,
        descricao,
        valor: Math.round(valor * 100) / 100,
        data: `${ano}-${pad2(mes + 1)}-${pad2(dia)}`
      });
    };

    for (let offset = MESES - 1; offset >= 0; offset--) {
      const base = new Date(agora.getFullYear(), agora.getMonth() - offset, 1);
      const ano = base.getFullYear();
      const mes = base.getMonth();
      const ultimoDia = new Date(ano, mes + 1, 0).getDate();
      const maxDia = offset === 0 ? agora.getDate() : ultimoDia;
      const ciclo = (MESES - 1 - offset);

      adicionar(ano, mes, 5, maxDia, 'receita', 'Salário', 'Salário — Aurora Studio', 4200);

      const freelas = ['Projeto landing page', 'Identidade visual freelance', 'Manutenção de site'];
      adicionar(ano, mes, 12, maxDia, 'receita', 'Freelance', freelas[ciclo % freelas.length], 650 + (ciclo % 3) * 120);

      adicionar(ano, mes, 27, maxDia, 'receita', 'Rendimentos', 'Rendimento CDB', 82 + (ciclo % 4) * 11);

      adicionar(ano, mes, 8, maxDia, 'despesa', 'Moradia', 'Aluguel', 1450);
      adicionar(ano, mes, 10, maxDia, 'despesa', 'Moradia', 'Condomínio', 420);
      adicionar(ano, mes, 15, maxDia, 'despesa', 'Moradia', 'Energia elétrica', 150 + (ciclo * 17) % 70);

      adicionar(ano, mes, 6, maxDia, 'despesa', 'Alimentação', 'Supermercado', 520 + (ciclo * 37) % 140);
      adicionar(ano, mes, 13, maxDia, 'despesa', 'Alimentação', 'Feira da semana', 95 + (ciclo * 11) % 40);
      adicionar(ano, mes, 20, maxDia, 'despesa', 'Alimentação', 'Restaurante', 84 + (ciclo * 9) % 45);
      adicionar(ano, mes, 23, maxDia, 'despesa', 'Alimentação', 'Padaria do bairro', 34.9);

      adicionar(ano, mes, 9, maxDia, 'despesa', 'Transporte', 'Combustível', 210 + (ciclo * 13) % 60);
      adicionar(ano, mes, 18, maxDia, 'despesa', 'Transporte', 'Transporte por app', 48 + (ciclo * 7) % 38);

      adicionar(ano, mes, 3, maxDia, 'despesa', 'Assinaturas', 'Streaming de música', 21.9);
      adicionar(ano, mes, 14, maxDia, 'despesa', 'Assinaturas', 'Armazenamento em nuvem', 34.9);

      adicionar(ano, mes, 4, maxDia, 'despesa', 'Saúde', 'Academia', 129.9);
      adicionar(ano, mes, 17, maxDia, 'despesa', 'Saúde', 'Farmácia', 58 + (ciclo * 5) % 40);

      adicionar(ano, mes, 19, maxDia, 'despesa', 'Lazer', 'Cinema com amigos', 68 + (ciclo * 3) % 20);
      adicionar(ano, mes, 24, maxDia, 'despesa', 'Lazer', 'Passeio de fim de semana', 95);

      adicionar(ano, mes, 11, maxDia, 'despesa', 'Educação', 'Curso de JavaScript', 89.9);

      if (offset === 0) {
        adicionar(ano, mes, 21, maxDia, 'despesa', 'Compras', 'Livro técnico', 74.9);
      } else {
        adicionar(ano, mes, 21, maxDia, 'despesa', 'Compras', 'Compras do mês', 180 + (ciclo * 29) % 130);
        if (ciclo % 2 === 1) adicionar(ano, mes, 16, maxDia, 'despesa', 'Compras', 'Tênis de corrida', 289.9);
      }
    }

    return lista;
  }

  function clonarMetas() {
    return METAS_BASE.map((m) => ({ ...m }));
  }

  function carregarDados() {
    try {
      const bruto = localStorage.getItem(STORAGE_KEY);
      if (bruto) {
        const salvo = JSON.parse(bruto);
        if (salvo && salvo.versao === 1 && Array.isArray(salvo.transacoes) && salvo.transacoes.length && Array.isArray(salvo.metas) && salvo.metas.length) {
          return { transacoes: salvo.transacoes, metas: salvo.metas };
        }
      }
    } catch (erro) {
      /* localStorage indisponível ou conteúdo inválido: usa a demonstração */
    }
    return { transacoes: gerarTransacoes(), metas: clonarMetas() };
  }

  function salvarDados() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({
        versao: 1,
        salvoEm: Date.now(),
        transacoes: state.transacoes,
        metas: state.metas
      }));
    } catch (erro) {
      /* modo restrito: segue em memória */
    }
  }

  /* ======================================================================
     Cálculos do mês selecionado
     ====================================================================== */
  function dadosDoMes(offset) {
    const base = baseDoOffset(offset);
    const chave = chaveMes(base);
    const transacoes = state.transacoes.filter((t) => t.data.startsWith(chave));
    const receitas = transacoes.filter((t) => t.tipo === 'receita');
    const despesas = transacoes.filter((t) => t.tipo === 'despesa');
    const totalReceitas = receitas.reduce((s, t) => s + t.valor, 0);
    const totalDespesas = despesas.reduce((s, t) => s + t.valor, 0);
    const resultado = totalReceitas - totalDespesas;
    const taxa = totalReceitas > 0 ? (resultado / totalReceitas) * 100 : 0;
    return { base, chave, transacoes, receitas, despesas, totalReceitas, totalDespesas, resultado, taxa };
  }

  function saldoAte(fimIso) {
    const movimento = state.transacoes.reduce((soma, t) => {
      if (fimIso && t.data > fimIso) return soma;
      return soma + (t.tipo === 'receita' ? t.valor : -t.valor);
    }, 0);
    return SALDO_INICIAL + movimento;
  }

  function saldosDosMeses() {
    return Array.from({ length: MESES }, (_, i) => {
      const offset = MESES - 1 - i;
      const base = baseDoOffset(offset);
      const ultimoDia = new Date(base.getFullYear(), base.getMonth() + 1, 0).getDate();
      const fimIso = `${base.getFullYear()}-${pad2(base.getMonth() + 1)}-${pad2(ultimoDia)}`;
      return {
        offset,
        rotulo: MESES_CURTOS[base.getMonth()],
        saldo: saldoAte(fimIso)
      };
    });
  }

  function agruparPorCategoria(transacoes) {
    const mapa = new Map();
    transacoes.forEach((t) => {
      mapa.set(t.categoria, (mapa.get(t.categoria) || 0) + t.valor);
    });
    return Array.from(mapa.entries())
      .map(([nome, total]) => ({ nome, total, ...categoriaConfig('despesa', nome) }))
      .sort((a, b) => b.total - a.total);
  }

  /* ======================================================================
     Cabeçalho / mês / navegação
     ====================================================================== */
  function renderMes() {
    const base = baseDoOffset(state.offset);
    dom.monthLabel.textContent = `${nomeMes(base)} ${base.getFullYear()}`;
    dom.prevMonth.disabled = state.offset >= MESES - 1;
    dom.nextMonth.disabled = state.offset <= 0;
  }

  function mudarMes(delta) {
    const novo = Math.min(MESES - 1, Math.max(0, state.offset + delta));
    if (novo === state.offset) return;
    state.offset = novo;
    state.tipo = 'todos';
    state.busca = '';
    state.limite = LIMITE_PADRAO;
    dom.txSearch.value = '';
    dom.txSearchClear.hidden = true;
    renderTudo();
  }

  function fecharMenuMobile() {
    if (!dom.mobileNav || dom.mobileNav.hidden) return;
    dom.mobileNav.hidden = true;
    dom.mobileMenuBtn.setAttribute('aria-expanded', 'false');
    dom.mobileMenuBtn.setAttribute('aria-label', 'Abrir menu');
  }

  function configurarNavegacao() {
    if (dom.mobileMenuBtn && dom.mobileNav) {
      dom.mobileMenuBtn.addEventListener('click', () => {
        const abrindo = dom.mobileNav.hidden;
        dom.mobileNav.hidden = !abrindo;
        dom.mobileMenuBtn.setAttribute('aria-expanded', String(abrindo));
        dom.mobileMenuBtn.setAttribute('aria-label', abrindo ? 'Fechar menu' : 'Abrir menu');
      });
      dom.mobileNav.addEventListener('click', (ev) => {
        if (ev.target.closest('a, button')) fecharMenuMobile();
      });
      document.addEventListener('click', (ev) => {
        if (dom.mobileNav.hidden) return;
        if (!ev.target.closest('#mobileNav') && !ev.target.closest('#mobileMenuBtn')) fecharMenuMobile();
      });
    }

    const secaoPorLink = (link) => {
      const href = link.getAttribute('href') || '';
      return href.startsWith('#') ? href.slice(1) : '';
    };

    dom.navLinks.forEach((link) => {
      link.addEventListener('click', () => {
        const secao = secaoPorLink(link);
        if (secao) {
          dom.navLinks.forEach((l) => l.classList.toggle('is-active', secaoPorLink(l) === secao));
        }
      });
    });

    if ('IntersectionObserver' in window) {
      const ids = ['visao', 'transacoes', 'metas', 'orcamento'];
      const observador = new IntersectionObserver((entradas) => {
        const visivel = entradas.filter((e) => e.isIntersecting).sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (!visivel) return;
        const id = visivel.target.id;
        dom.navLinks.forEach((l) => l.classList.toggle('is-active', secaoPorLink(l) === id));
      }, { rootMargin: '-20% 0px -62% 0px', threshold: [0, 0.15, 0.45] });
      ids.forEach((id) => {
        const el = document.getElementById(id);
        if (el) observador.observe(el);
      });
    }
  }

  /* ======================================================================
     Renderização: resumo, saldo e indicadores
     ====================================================================== */
  function renderResumo(mes) {
    const { base, receitas, despesas, totalReceitas, totalDespesas, resultado, taxa } = mes;
    const inicioIso = `${base.getFullYear()}-${pad2(base.getMonth() + 1)}-01`;
    const saldoAnterior = saldoAte('0000') + state.transacoes.reduce((s, t) => {
      if (t.data >= inicioIso) return s;
      return s + (t.tipo === 'receita' ? t.valor : -t.valor);
    }, 0);
    const saldoAtual = saldoAte(`${base.getFullYear()}-${pad2(base.getMonth() + 1)}-31`);
    const delta = saldoAtual - saldoAnterior;

    dom.totalBalance.textContent = formatarMoeda(saldoAtual);
    dom.balanceDelta.textContent = `${delta >= 0 ? '+' : '−'} ${formatarMoeda(Math.abs(delta))}`;
    dom.balanceDelta.style.color = delta >= 0 ? '' : '#ffb49e';
    dom.balanceIn.textContent = formatarMoeda(totalReceitas);
    dom.balanceOut.textContent = formatarMoeda(totalDespesas);

    dom.incomeCount.textContent = `${receitas.length} ${plural(receitas.length, 'entrada', 'entradas')}`;
    dom.incomeValue.textContent = formatarMoeda(totalReceitas);
    const salario = receitas.filter((t) => t.categoria === 'Salário').reduce((s, t) => s + t.valor, 0);
    if (totalReceitas > 0 && salario > 0) {
      dom.incomeFoot.textContent = `Salário representa ${Math.round((salario / totalReceitas) * 100)}% das entradas`;
    } else if (receitas.length) {
      dom.incomeFoot.textContent = `Maior entrada: ${receitas.slice().sort((a, b) => b.valor - a.valor)[0].descricao}`;
    } else {
      dom.incomeFoot.textContent = 'Nenhuma receita registrada neste mês';
    }

    dom.expenseCount.textContent = `${despesas.length} ${plural(despesas.length, 'saída', 'saídas')}`;
    dom.expenseValue.textContent = formatarMoeda(totalDespesas);
    const porCategoria = agruparPorCategoria(despesas);
    dom.expenseFoot.textContent = porCategoria.length
      ? `Maior gasto: ${porCategoria[0].nome} · ${formatarMoeda(porCategoria[0].total)}`
      : 'Nenhuma despesa registrada neste mês';

    const positivo = resultado >= 0;
    dom.resultBadge.textContent = positivo ? 'Positivo' : 'Negativo';
    dom.monthResult.textContent = `${positivo ? '' : '−'}${formatarMoeda(Math.abs(resultado))}`;
    dom.monthResultFoot.textContent = positivo
      ? `Você guardou ${formatarMoeda(resultado)} neste mês`
      : `As despesas passaram das receitas em ${formatarMoeda(Math.abs(resultado))}`;

    const taxaArredondada = Math.round(taxa);
    dom.savingsRate.textContent = `${taxaArredondada}%`;
    dom.savingsBarFill.style.width = `${Math.max(0, Math.min(100, taxa))}%`;
    if (taxa >= META_POUPANCA) {
      dom.savingsBadge.textContent = 'Meta batida';
      dom.savingsFoot.textContent = `${taxaArredondada}% da renda sobrou · meta de ${META_POUPANCA}%`;
    } else if (taxa >= 0) {
      dom.savingsBadge.textContent = 'Abaixo da meta';
      const faltam = Math.ceil(META_POUPANCA - taxa);
      dom.savingsFoot.textContent = `Faltam ${faltam} p.p. para a meta de ${META_POUPANCA}%`;
    } else {
      dom.savingsBadge.textContent = 'No vermelho';
      dom.savingsFoot.textContent = `As despesas superaram as receitas em ${Math.abs(taxaArredondada)}%`;
    }
  }

  /* ======================================================================
     Gráfico de evolução (SVG)
     ====================================================================== */
  function caminhoSuave(pontos) {
    if (!pontos.length) return '';
    if (pontos.length === 1) return `M ${pontos[0].x.toFixed(1)} ${pontos[0].y.toFixed(1)}`;
    let d = `M ${pontos[0].x.toFixed(1)} ${pontos[0].y.toFixed(1)}`;
    for (let i = 0; i < pontos.length - 1; i++) {
      const p0 = pontos[i - 1] || pontos[i];
      const p1 = pontos[i];
      const p2 = pontos[i + 1];
      const p3 = pontos[i + 2] || p2;
      const t = 0.16;
      const c1x = p1.x + (p2.x - p0.x) * t;
      const c1y = p1.y + (p2.y - p0.y) * t;
      const c2x = p2.x - (p3.x - p1.x) * t;
      const c2y = p2.y - (p3.y - p1.y) * t;
      d += ` C ${c1x.toFixed(1)} ${c1y.toFixed(1)}, ${c2x.toFixed(1)} ${c2y.toFixed(1)}, ${p2.x.toFixed(1)} ${p2.y.toFixed(1)}`;
    }
    return d;
  }

  function renderAreaChart(offsetSelecionado) {
    const W = 720;
    const H = 270;
    const left = 62;
    const right = 22;
    const top = 34;
    const bottom = 34;
    const plotW = W - left - right;
    const plotH = H - top - bottom;
    const baseY = top + plotH;

    const dados = saldosDosMeses();
    const valores = dados.map((d) => d.saldo);
    const brutoMin = Math.min(...valores);
    const brutoMax = Math.max(...valores);
    const folga = Math.max(450, (brutoMax - brutoMin) * 0.18);
    const min = Math.max(0, brutoMin - folga);
    const max = brutoMax + folga;
    const span = max - min || 1;

    const x = (i) => left + (plotW * i) / (dados.length - 1);
    const y = (v) => top + ((max - v) / span) * plotH;

    const pontos = dados.map((d, i) => ({ x: x(i), y: y(d.saldo), ...d }));

    let grade = '';
    for (let g = 0; g < 4; g++) {
      const valor = min + (span * g) / 3;
      const gy = top + plotH - (plotH * g) / 3;
      grade += `
        <line class="chart-grid-line" x1="${left}" y1="${gy.toFixed(1)}" x2="${W - right}" y2="${gy.toFixed(1)}"></line>
        <text class="chart-axis-label" x="${left - 10}" y="${(gy + 3.5).toFixed(1)}" text-anchor="end">${formatarEixo(valor)}</text>
      `;
    }

    const linha = caminhoSuave(pontos);
    const area = `${linha} L ${pontos[pontos.length - 1].x.toFixed(1)} ${baseY} L ${pontos[0].x.toFixed(1)} ${baseY} Z`;

    let rotulos = '';
    let marcadores = '';
    let bolha = '';

    pontos.forEach((p) => {
      const selecionado = p.offset === offsetSelecionado;
      rotulos += `
        <text class="chart-axis-label chart-month-label${selecionado ? ' is-selected' : ''}" x="${p.x.toFixed(1)}" y="${H - 10}" text-anchor="middle">${p.rotulo}</text>
      `;
      marcadores += `
        <circle class="chart-dot${selecionado ? ' is-selected' : ''}" cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="${selecionado ? 6 : 4}">
          <title>${p.rotulo}: ${formatarMoeda(p.saldo)}</title>
        </circle>
      `;
      if (selecionado) {
        const texto = formatarMoedaInteira(p.saldo);
        const largura = Math.max(74, texto.length * 6.4 + 20);
        const bx = Math.min(W - right - largura, Math.max(left, p.x - largura / 2));
        const by = p.y - 42 < 4 ? p.y + 15 : p.y - 42;
        bolha = `
          <line x1="${p.x.toFixed(1)}" y1="${(by + 24).toFixed(1)}" x2="${p.x.toFixed(1)}" y2="${(p.y - 6).toFixed(1)}" stroke="rgba(14,59,44,.35)" stroke-width="1.5" stroke-dasharray="2 3"></line>
          <rect class="chart-tooltip-bg" x="${bx.toFixed(1)}" y="${by.toFixed(1)}" width="${largura.toFixed(1)}" height="24" rx="8"></rect>
          <text class="chart-tooltip-text" x="${(bx + largura / 2).toFixed(1)}" y="${(by + 15.5).toFixed(1)}" text-anchor="middle">${texto}</text>
        `;
      }
    });

    dom.areaChart.innerHTML = `
      <defs>
        <linearGradient id="areaFill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#b7d15a" stop-opacity="0.48"></stop>
          <stop offset="70%" stop-color="#d6f26b" stop-opacity="0.12"></stop>
          <stop offset="100%" stop-color="#d6f26b" stop-opacity="0"></stop>
        </linearGradient>
      </defs>
      ${grade}
      <path class="chart-area" d="${area}"></path>
      <path class="chart-line" d="${linha}"></path>
      ${marcadores}
      ${bolha}
      ${rotulos}
    `;

    dom.areaChart.setAttribute(
      'aria-label',
      `Evolução do saldo nos últimos 6 meses: ${dados.map((d) => `${d.rotulo}, ${formatarMoeda(d.saldo)}`).join('; ')}.`
    );
    dom.chartChip.textContent = 'Últimos 6 meses';
  }

  /* ======================================================================
     Donut de despesas por categoria
     ====================================================================== */
  function renderDonut(mes) {
    const categorias = agruparPorCategoria(mes.despesas);
    const total = mes.totalDespesas;
    const NS = 'http://www.w3.org/2000/svg';
    $$('.donut-seg', dom.donut).forEach((s) => s.remove());

    if (!categorias.length || total <= 0) {
      dom.donutTotal.textContent = 'R$ 0';
      dom.donutLegend.innerHTML = '<li style="color:var(--muted)">Sem despesas neste mês.</li>';
      dom.donutInsight.innerHTML = 'Nenhuma despesa registrada neste mês. Que tal começar <strong>adicionando uma transação</strong>?';
      dom.donutSub.textContent = `${nomeMes(mes.base)} de ${mes.base.getFullYear()} · sem despesas`;
      return;
    }

    let fatias = categorias.map((c) => ({ ...c }));
    if (fatias.length > 5) {
      const resto = fatias.slice(5).reduce((s, c) => s + c.total, 0);
      fatias = fatias.slice(0, 5);
      fatias.push({ nome: 'Outras', total: resto, cor: '#a9b0a7', fg: '#5c665e' });
    }

    let acumulado = 0;
    fatias.forEach((f) => {
      const pct = (f.total / total) * 100;
      const circle = document.createElementNS(NS, 'circle');
      circle.setAttribute('class', 'donut-seg');
      circle.setAttribute('cx', '21');
      circle.setAttribute('cy', '21');
      circle.setAttribute('r', '15.9155');
      circle.setAttribute('stroke', f.cor);
      circle.setAttribute('stroke-dasharray', `${pct.toFixed(2)} ${(100 - pct).toFixed(2)}`);
      circle.setAttribute('stroke-dashoffset', (-acumulado).toFixed(2));
      const title = document.createElementNS(NS, 'title');
      title.textContent = `${f.nome}: ${formatarMoeda(f.total)} (${Math.round(pct)}%)`;
      circle.appendChild(title);
      dom.donut.appendChild(circle);
      acumulado += pct;
    });

    dom.donutTotal.textContent = formatarCompacto(total);
    dom.donutLegend.innerHTML = fatias.map((f) => {
      const pct = Math.round((f.total / total) * 100);
      return `
        <li>
          <span class="donut-dot" style="background:${f.cor}"></span>
          <span class="donut-name" title="${escapeHtml(f.nome)}">${escapeHtml(f.nome)}</span>
          <span class="donut-val" title="${Math.round(pct)}% das despesas">${formatarCompacto(f.total)}</span>
        </li>
      `;
    }).join('');
    dom.donutSub.textContent = `${nomeMes(mes.base)} de ${mes.base.getFullYear()}`;

    const maior = categorias[0];
    const fatia = Math.round((maior.total / total) * 100);
    dom.donutInsight.innerHTML = `A maior parte das saídas ficou em <strong>${escapeHtml(maior.nome)}</strong>: ${formatarMoeda(maior.total)}, ou <strong>${fatia}%</strong> das despesas do mês.`;
  }

  /* ======================================================================
     Lista de transações
     ====================================================================== */
  function transacoesFiltradas(mes) {
    const q = normalizarTexto(state.busca);
    return mes.transacoes
      .filter((t) => state.tipo === 'todos' || t.tipo === state.tipo)
      .filter((t) => {
        if (!q) return true;
        return normalizarTexto(`${t.descricao} ${t.categoria}`).includes(q);
      })
      .sort((a, b) => (a.data === b.data ? b.id.localeCompare(a.id) : b.data.localeCompare(a.data)));
  }

  function renderTransacoes(mes) {
    const base = mes.base;
    const nome = nomeMes(base);
    dom.txSub.textContent = `Tudo o que entrou e saiu em ${nome.toLowerCase()} de ${base.getFullYear()}.`;
    dom.typeChips.querySelectorAll('.type-chip').forEach((chip) => {
      const ativo = chip.dataset.type === state.tipo;
      chip.classList.toggle('is-active', ativo);
      chip.setAttribute('aria-pressed', String(ativo));
    });

    const lista = transacoesFiltradas(mes);
    const visiveis = lista.slice(0, state.limite);

    dom.txEmpty.hidden = lista.length > 0;
    dom.txList.hidden = lista.length === 0;

    dom.txList.innerHTML = visiveis.map((t, i) => {
      const cat = categoriaConfig(t.tipo, t.categoria);
      const escuro = temaEscuro();
      const entrada = t.tipo === 'receita';
      return `
        <div class="tx-row" style="--i:${i};--cat-bg:${escuro ? cat.bgD : cat.bg};--cat-fg:${escuro ? cat.fgD : cat.fg}" data-id="${escapeHtml(t.id)}">
          <span class="tx-icon">${icon(cat.icone)}</span>
          <div class="tx-main">
            <strong title="${escapeHtml(t.descricao)}">${escapeHtml(t.descricao)}</strong>
            <div class="tx-meta"><i></i>${escapeHtml(cat.nome)}${entrada ? ' · Entrada' : ' · Saída'}</div>
          </div>
          <span class="tx-date">${formatarDataCurta(t.data)}</span>
          <span class="tx-value tx-value--${entrada ? 'in' : 'out'}">${entrada ? '+' : '−'} ${formatarMoeda(t.valor)}</span>
          <button type="button" class="tx-del" data-del="${escapeHtml(t.id)}" aria-label="Excluir transação ${escapeHtml(t.descricao)}">
            ${icon('trash')}
          </button>
        </div>
      `;
    }).join('');

    const filtrando = state.tipo !== 'todos' || state.busca.trim() !== '';
    if (!lista.length) {
      dom.txInfo.textContent = 'Nenhuma transação encontrada';
    } else if (filtrando) {
      dom.txInfo.textContent = `Mostrando ${visiveis.length} de ${lista.length} ${plural(lista.length, 'transação encontrada', 'transações encontradas')}`;
    } else {
      dom.txInfo.textContent = `${lista.length} ${plural(lista.length, 'transação', 'transações')} em ${nome.toLowerCase()} · mostrando ${visiveis.length}`;
    }

    const restantes = lista.length - visiveis.length;
    dom.txMore.hidden = restantes <= 0;
    if (restantes > 0) dom.txMore.textContent = `Mostrar mais (${restantes})`;
  }

  /* ======================================================================
     Metas e orçamento
     ====================================================================== */
  function renderMetas() {
    const ativas = state.metas.filter((m) => m.atual < m.alvo).length;
    dom.goalsChip.textContent = ativas ? `${ativas} ${plural(ativas, 'ativa', 'ativas')}` : 'Todas concluídas';

    const escuro = temaEscuro();
    dom.goalsList.innerHTML = state.metas.map((m) => {
      const completo = m.atual >= m.alvo;
      const pct = Math.max(0, Math.min(100, Math.round((m.atual / m.alvo) * 100)));
      const falta = Math.max(0, m.alvo - m.atual);
      return `
        <article class="goal-card${completo ? ' is-complete' : ''}">
          <div class="goal-top">
            <span class="goal-icon" style="background:${escuro ? m.bgD : m.bg};color:${escuro ? m.fgD : m.fg}">${icon(m.icone)}</span>
            <div class="goal-info">
              <strong>${escapeHtml(m.nome)}</strong>
              <small>${completo ? 'Meta concluída 🎉' : `Faltam ${formatarMoedaInteira(falta)} · ${escapeHtml(m.prazo)}`}</small>
            </div>
            <span class="goal-pct">${pct}%</span>
          </div>
          <div class="goal-bar" role="progressbar" aria-label="${escapeHtml(m.nome)}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${pct}">
            <span style="width:${pct}%;background:${m.fill}"></span>
          </div>
          <div class="goal-foot">
            <span class="goal-values"><strong>${formatarMoedaInteira(m.atual)}</strong> de ${formatarMoedaInteira(m.alvo)}</span>
            <button type="button" class="goal-add" data-goal="${escapeHtml(m.id)}" ${completo ? 'disabled' : ''}>${completo ? 'Concluída' : '+ R$ 100'}</button>
          </div>
        </article>
      `;
    }).join('');
  }

  function renderOrcamento(mes) {
    const gastos = new Map();
    mes.despesas.forEach((t) => gastos.set(t.categoria, (gastos.get(t.categoria) || 0) + t.valor));

    dom.budgetList.innerHTML = ORCAMENTOS.map((o) => {
      const gasto = gastos.get(o.nome) || 0;
      const pct = (gasto / o.limite) * 100;
      const classe = pct > 100 ? ' is-over' : pct >= 80 ? ' is-warn' : '';
      const largura = Math.min(100, pct);
      return `
        <div class="budget-row${classe}" title="${Math.round(pct)}% do limite usado">
          <div class="budget-top">
            <span class="budget-name">${escapeHtml(o.nome)}</span>
            <span class="budget-num">${formatarMoedaInteira(gasto)} <small>/ ${formatarMoedaInteira(o.limite)}</small></span>
          </div>
          <div class="budget-bar"><span style="width:${largura.toFixed(1)}%"></span></div>
        </div>
      `;
    }).join('');
  }

  /* ======================================================================
     Render geral
     ====================================================================== */
  function renderTudo() {
    renderMes();
    const mes = dadosDoMes(state.offset);
    renderResumo(mes);
    renderAreaChart(state.offset);
    renderDonut(mes);
    renderTransacoes(mes);
    renderMetas();
    renderOrcamento(mes);
  }

  /* ======================================================================
     Toast
     ====================================================================== */
  function mostrarToast(mensagem) {
    if (!dom.toast) return;
    const texto = $('.toast-text', dom.toast);
    if (texto) texto.textContent = mensagem;
    dom.toast.classList.add('is-visible');
    clearTimeout(state.toastTimer);
    state.toastTimer = setTimeout(() => dom.toast.classList.remove('is-visible'), 3000);
  }

  /* ======================================================================
     Modal de nova transação
     ====================================================================== */
  function popularCategorias(tipoSelecionado) {
    const tipo = tipoSelecionado === 'receita' ? 'receita' : 'despesa';
    dom.txCategoria.innerHTML = CATEGORIAS[tipo]
      .map((c) => `<option value="${escapeHtml(c.nome)}">${escapeHtml(c.nome)}</option>`)
      .join('');
  }

  function limparErrosModal() {
    dom.errDescricao.textContent = '';
    dom.errValor.textContent = '';
    dom.errData.textContent = '';
    [dom.txDescricao, dom.txValor, dom.txData].forEach((campo) => campo.classList.remove('has-error'));
  }

  function dataPadraoModal() {
    const agora = new Date();
    if (state.offset === 0) return isoLocal(agora);
    const base = baseDoOffset(state.offset);
    return `${base.getFullYear()}-${pad2(base.getMonth() + 1)}-15`;
  }

  function abrirModal() {
    state.lastFocus = document.activeElement;
    dom.txForm.reset();
    limparErrosModal();
    popularCategorias('despesa');
    dom.txData.value = dataPadraoModal();

    const maisAntigo = baseDoOffset(MESES - 1);
    dom.txData.min = `${maisAntigo.getFullYear()}-${pad2(maisAntigo.getMonth() + 1)}-01`;
    dom.txData.max = isoLocal(new Date());

    dom.txOverlay.hidden = false;
    document.body.classList.add('no-scroll');
    dom.txOverlay.classList.remove('is-open');
    requestAnimationFrame(() => requestAnimationFrame(() => {
      dom.txOverlay.classList.add('is-open');
      dom.txModal.focus({ preventScroll: true });
      setTimeout(() => dom.txDescricao.focus({ preventScroll: true }), 60);
    }));
  }

  function fecharModal() {
    if (dom.txOverlay.hidden) return;
    dom.txOverlay.classList.remove('is-open');
    document.body.classList.remove('no-scroll');
    const painel = dom.txModal;
    let finalizado = false;
    const encerrar = () => {
      if (finalizado) return;
      finalizado = true;
      dom.txOverlay.hidden = true;
      painel.removeEventListener('transitionend', aoTerminar);
      if (state.lastFocus && typeof state.lastFocus.focus === 'function') {
        state.lastFocus.focus({ preventScroll: true });
      }
    };
    const aoTerminar = (ev) => {
      if (ev.target === painel) encerrar();
    };
    painel.addEventListener('transitionend', aoTerminar);
    setTimeout(encerrar, 380);
  }

  function validarFormulario() {
    limparErrosModal();
    let primeiro = null;
    const descricao = dom.txDescricao.value.trim();
    const valor = parseFloat(String(dom.txValor.value).replace(',', '.'));
    const data = dom.txData.value;
    let dataObj = null;

    if (descricao.length < 2) {
      dom.errDescricao.textContent = 'Informe uma descrição com pelo menos 2 caracteres.';
      dom.txDescricao.classList.add('has-error');
      primeiro = primeiro || dom.txDescricao;
    }
    if (!Number.isFinite(valor) || valor <= 0) {
      dom.errValor.textContent = 'Digite um valor maior que zero.';
      dom.txValor.classList.add('has-error');
      primeiro = primeiro || dom.txValor;
    }
    if (!data) {
      dom.errData.textContent = 'Escolha a data da transação.';
      dom.txData.classList.add('has-error');
      primeiro = primeiro || dom.txData;
    } else {
      dataObj = parseIso(data);
      const maisAntigo = baseDoOffset(MESES - 1);
      const inicio = new Date(maisAntigo.getFullYear(), maisAntigo.getMonth(), 1);
      const hoje = new Date();
      const fim = new Date(hoje.getFullYear(), hoje.getMonth(), hoje.getDate());
      if (Number.isNaN(dataObj.getTime()) || dataObj < inicio || dataObj > fim) {
        dom.errData.textContent = 'Escolha uma data entre os últimos 6 meses e hoje.';
        dom.txData.classList.add('has-error');
        primeiro = primeiro || dom.txData;
        dataObj = null;
      }
    }

    if (primeiro) {
      primeiro.focus();
      return null;
    }

    const tipoEl = $('input[name="tipo"]:checked', dom.txForm);
    const tipo = tipoEl && tipoEl.value === 'receita' ? 'receita' : 'despesa';
    const categoriaValida = CATEGORIAS[tipo].some((c) => c.nome === dom.txCategoria.value);
    return {
      tipo,
      descricao,
      valor: Math.round(valor * 100) / 100,
      categoria: categoriaValida ? dom.txCategoria.value : 'Outros',
      data,
      dataObj
    };
  }

  function enviarTransacao(ev) {
    ev.preventDefault();
    const dados = validarFormulario();
    if (!dados) return;

    const nova = {
      id: `t-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      tipo: dados.tipo,
      categoria: dados.categoria,
      descricao: dados.descricao,
      valor: dados.valor,
      data: dados.data
    };
    state.transacoes.push(nova);

    const agora = new Date();
    const diff = (agora.getFullYear() - dados.dataObj.getFullYear()) * 12 + (agora.getMonth() - dados.dataObj.getMonth());
    state.offset = Math.min(MESES - 1, Math.max(0, diff));
    state.tipo = 'todos';
    state.busca = '';
    state.limite = LIMITE_PADRAO;
    dom.txSearch.value = '';
    dom.txSearchClear.hidden = true;

    salvarDados();
    fecharModal();
    renderTudo();
    mostrarToast(`${dados.tipo === 'receita' ? 'Receita' : 'Despesa'} de ${formatarMoeda(dados.valor)} adicionada`);
  }

  /* ======================================================================
     Eventos
     ====================================================================== */
  function configurarEventos() {
    dom.prevMonth.addEventListener('click', () => mudarMes(1));
    dom.nextMonth.addEventListener('click', () => mudarMes(-1));

    if (dom.themeToggle) {
      dom.themeToggle.addEventListener('click', () => {
        const novo = temaEscuro() ? 'light' : 'dark';
        document.documentElement.dataset.theme = novo;
        try { localStorage.setItem('finora.theme', novo); } catch (erro) { /* ignora */ }
        atualizarBotaoTema();
        renderTudo();
      });
    }

    dom.btnNew.addEventListener('click', abrirModal);
    if (dom.btnNewMobile) dom.btnNewMobile.addEventListener('click', abrirModal);
    if (dom.btnNewInline) dom.btnNewInline.addEventListener('click', abrirModal);

    // Busca
    dom.txSearch.addEventListener('input', () => {
      state.busca = dom.txSearch.value;
      state.limite = LIMITE_PADRAO;
      dom.txSearchClear.hidden = dom.txSearch.value.length === 0;
      renderTransacoes(dadosDoMes(state.offset));
    });
    dom.txSearchClear.addEventListener('click', () => {
      dom.txSearch.value = '';
      state.busca = '';
      state.limite = LIMITE_PADRAO;
      dom.txSearchClear.hidden = true;
      renderTransacoes(dadosDoMes(state.offset));
      dom.txSearch.focus();
    });

    // Filtro por tipo
    dom.typeChips.addEventListener('click', (ev) => {
      const chip = ev.target.closest('[data-type]');
      if (!chip) return;
      state.tipo = chip.dataset.type;
      state.limite = LIMITE_PADRAO;
      renderTransacoes(dadosDoMes(state.offset));
    });

    // Mostrar mais
    dom.txMore.addEventListener('click', () => {
      state.limite += LIMITE_PADRAO;
      renderTransacoes(dadosDoMes(state.offset));
    });

    // Limpar filtros do vazio
    dom.txClearFilters.addEventListener('click', () => {
      state.tipo = 'todos';
      state.busca = '';
      state.limite = LIMITE_PADRAO;
      dom.txSearch.value = '';
      dom.txSearchClear.hidden = true;
      renderTransacoes(dadosDoMes(state.offset));
    });

    // Excluir transação
    dom.txList.addEventListener('click', (ev) => {
      const btn = ev.target.closest('[data-del]');
      if (!btn) return;
      const id = btn.dataset.del;
      const alvo = state.transacoes.find((t) => t.id === id);
      if (!alvo) return;
      const ok = window.confirm(`Excluir a transação “${alvo.descricao}” de ${formatarMoeda(alvo.valor)}?`);
      if (!ok) return;
      state.transacoes = state.transacoes.filter((t) => t.id !== id);
      salvarDados();
      renderTudo();
      mostrarToast('Transação excluída');
    });

    // Metas: aporte rápido
    dom.goalsList.addEventListener('click', (ev) => {
      const btn = ev.target.closest('[data-goal]');
      if (!btn) return;
      const meta = state.metas.find((m) => m.id === btn.dataset.goal);
      if (!meta || meta.atual >= meta.alvo) return;
      const antes = meta.atual;
      meta.atual = Math.min(meta.alvo, meta.atual + 100);
      salvarDados();
      renderMetas();
      if (meta.atual >= meta.alvo) {
        mostrarToast(`Meta “${meta.nome}” concluída!`);
      } else {
        const guardado = meta.atual - antes;
        mostrarToast(`${formatarMoeda(guardado)} guardados em ${meta.nome}`);
      }
    });

    // Modal
    dom.txClose.addEventListener('click', fecharModal);
    dom.txCancel.addEventListener('click', fecharModal);
    dom.txOverlay.addEventListener('mousedown', (ev) => {
      if (ev.target === dom.txOverlay) fecharModal();
    });
    dom.txForm.addEventListener('submit', enviarTransacao);
    $$('input[name="tipo"]', dom.txForm).forEach((radio) => {
      radio.addEventListener('change', () => {
        if (radio.checked) popularCategorias(radio.value);
      });
    });
    [[dom.txDescricao, dom.errDescricao], [dom.txValor, dom.errValor], [dom.txData, dom.errData]].forEach(([campo, erro]) => {
      campo.addEventListener('input', () => {
        campo.classList.remove('has-error');
        erro.textContent = '';
      });
    });

    // Escape e atalhos
    document.addEventListener('keydown', (ev) => {
      if (ev.key === 'Escape') {
        if (!dom.txOverlay.hidden) {
          fecharModal();
          return;
        }
        if (dom.mobileNav && !dom.mobileNav.hidden) {
          fecharMenuMobile();
          dom.mobileMenuBtn.focus();
          return;
        }
      }
      const digitando = /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement && document.activeElement.tagName);
      if (ev.key === '/' && !digitando && dom.txOverlay.hidden) {
        ev.preventDefault();
        dom.txSearch.focus();
        dom.txSearch.select();
      }
    });

    // Restaurar demonstração
    dom.btnReset.addEventListener('click', () => {
      const ok = window.confirm('Restaurar os dados de demonstração? As transações, metas e alterações salvas neste navegador serão apagadas.');
      if (!ok) return;
      try { localStorage.removeItem(STORAGE_KEY); } catch (erro) { /* ignora */ }
      state.transacoes = gerarTransacoes();
      state.metas = clonarMetas();
      state.offset = 0;
      state.tipo = 'todos';
      state.busca = '';
      state.limite = LIMITE_PADRAO;
      dom.txSearch.value = '';
      dom.txSearchClear.hidden = true;
      fecharMenuMobile();
      renderTudo();
      mostrarToast('Demonstração restaurada');
    });
  }

  /* ======================================================================
     Inicialização
     ====================================================================== */
  function iniciar() {
    const dados = carregarDados();
    state.transacoes = dados.transacoes;
    state.metas = dados.metas;
    salvarDados();
    atualizarBotaoTema();
    configurarNavegacao();
    configurarEventos();
    renderTudo();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', iniciar);
  } else {
    iniciar();
  }
})();
