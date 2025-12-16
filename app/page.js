'use client';
import { useState, useEffect, useRef, useMemo } from 'react';
import dynamic from 'next/dynamic';

const PieChart = dynamic(() => import('recharts').then(m => m.PieChart), { ssr: false });
const Pie = dynamic(() => import('recharts').then(m => m.Pie), { ssr: false });
const Cell = dynamic(() => import('recharts').then(m => m.Cell), { ssr: false });
const LineChart = dynamic(() => import('recharts').then(m => m.LineChart), { ssr: false });
const Line = dynamic(() => import('recharts').then(m => m.Line), { ssr: false });
const BarChart = dynamic(() => import('recharts').then(m => m.BarChart), { ssr: false });
const Bar = dynamic(() => import('recharts').then(m => m.Bar), { ssr: false });
const XAxis = dynamic(() => import('recharts').then(m => m.XAxis), { ssr: false });
const YAxis = dynamic(() => import('recharts').then(m => m.YAxis), { ssr: false });
const Tooltip = dynamic(() => import('recharts').then(m => m.Tooltip), { ssr: false });
const ResponsiveContainer = dynamic(() => import('recharts').then(m => m.ResponsiveContainer), { ssr: false });

const fmt = (v) => new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(v);
const fmtK = (v) => v >= 1e6 ? 'R$ ' + (v/1e6).toFixed(2) + 'M' : v >= 1e3 ? 'R$ ' + (v/1e3).toFixed(1) + 'K' : fmt(v);
const pct = (v) => (v >= 0 ? '+' : '') + v.toFixed(2) + '%';
const parseNum = (s) => parseFloat(String(s||'').replace(/[^\d,.-]/g,'').replace(',','.')) || 0;

const ACOES = {
  PETR4: { nome: 'Petrobras PN', setor: 'Petróleo', preco: 36.80, vr: 1.25, dy: 14.2, pl: 4.2, pvp: 1.1 },
  VALE3: { nome: 'Vale ON', setor: 'Mineração', preco: 59.20, vr: -0.85, dy: 8.5, pl: 5.8, pvp: 1.4 },
  ITUB4: { nome: 'Itaú Unibanco PN', setor: 'Bancos', preco: 33.50, vr: 0.45, dy: 6.8, pl: 8.2, pvp: 1.8 },
  BBDC4: { nome: 'Bradesco PN', setor: 'Bancos', preco: 11.90, vr: -0.35, dy: 9.2, pl: 7.5, pvp: 0.9 },
  BBAS3: { nome: 'Banco do Brasil ON', setor: 'Bancos', preco: 27.80, vr: 0.92, dy: 11.5, pl: 4.8, pvp: 0.8 },
  ABEV3: { nome: 'Ambev ON', setor: 'Bebidas', preco: 11.45, vr: -0.22, dy: 5.8, pl: 14.2, pvp: 2.8 },
  WEGE3: { nome: 'WEG ON', setor: 'Bens Industriais', preco: 53.80, vr: 1.55, dy: 1.2, pl: 35.0, pvp: 9.5 },
  RENT3: { nome: 'Localiza ON', setor: 'Locação', preco: 38.50, vr: 0.72, dy: 2.8, pl: 18.5, pvp: 2.2 },
  SUZB3: { nome: 'Suzano ON', setor: 'Papel', preco: 55.20, vr: -1.12, dy: 3.5, pl: 8.2, pvp: 1.5 },
  GGBR4: { nome: 'Gerdau PN', setor: 'Siderurgia', preco: 17.80, vr: 0.42, dy: 5.2, pl: 5.5, pvp: 0.9 },
  EMBR3: { nome: 'Embraer ON', setor: 'Aviação', preco: 56.40, vr: 2.35, dy: 0.8, pl: 22.0, pvp: 3.2 },
  JBSS3: { nome: 'JBS ON', setor: 'Alimentos', preco: 36.80, vr: 1.05, dy: 4.2, pl: 6.8, pvp: 1.8 },
  LREN3: { nome: 'Lojas Renner ON', setor: 'Varejo', preco: 14.20, vr: 0.28, dy: 3.5, pl: 12.8, pvp: 2.0 },
  MGLU3: { nome: 'Magazine Luiza ON', setor: 'Varejo', preco: 8.50, vr: 2.15, dy: 0, pl: -15.0, pvp: 1.5 },
  PRIO3: { nome: 'PRIO ON', setor: 'Petróleo', preco: 40.20, vr: 1.85, dy: 2.5, pl: 6.2, pvp: 2.8 },
  ELET3: { nome: 'Eletrobras ON', setor: 'Energia', preco: 36.50, vr: 0.82, dy: 4.5, pl: 8.5, pvp: 0.7 },
  CMIG4: { nome: 'Cemig PN', setor: 'Energia', preco: 10.90, vr: 0.55, dy: 12.2, pl: 5.2, pvp: 0.9 },
  VIVT3: { nome: 'Telefônica ON', setor: 'Telecom', preco: 51.80, vr: 0.22, dy: 5.8, pl: 15.5, pvp: 1.2 },
  SBSP3: { nome: 'Sabesp ON', setor: 'Saneamento', preco: 95.80, vr: 1.25, dy: 2.5, pl: 12.0, pvp: 1.8 },
  TAEE11: { nome: 'Taesa UNT', setor: 'Energia', preco: 34.20, vr: 0.32, dy: 9.8, pl: 7.5, pvp: 1.5 },
};

const FIIS = {
  HGLG11: { nome: 'CSHG Logística', seg: 'Logística', preco: 156.80, vr: 0.32, dy: 8.8, pvp: 0.92 },
  XPLG11: { nome: 'XP Log', seg: 'Logística', preco: 96.50, vr: 0.55, dy: 9.5, pvp: 0.88 },
  BTLG11: { nome: 'BTG Log', seg: 'Logística', preco: 97.80, vr: 0.28, dy: 8.9, pvp: 0.90 },
  HGBS11: { nome: 'Hedge Brasil Shopping', seg: 'Shoppings', preco: 195.50, vr: 0.35, dy: 8.2, pvp: 0.78 },
  XPML11: { nome: 'XP Malls', seg: 'Shoppings', preco: 100.80, vr: 0.42, dy: 9.0, pvp: 0.82 },
  VISC11: { nome: 'Vinci Shopping', seg: 'Shoppings', preco: 113.50, vr: 0.25, dy: 8.5, pvp: 0.80 },
  KNRI11: { nome: 'Kinea Renda Imob', seg: 'Lajes', preco: 140.50, vr: 0.15, dy: 8.0, pvp: 0.72 },
  MXRF11: { nome: 'Maxi Renda', seg: 'Papel', preco: 9.85, vr: -0.18, dy: 12.5, pvp: 0.95 },
  KNCR11: { nome: 'Kinea Rendimentos', seg: 'Papel', preco: 100.20, vr: 0.22, dy: 11.2, pvp: 0.98 },
  RECR11: { nome: 'REC Recebíveis', seg: 'Papel', preco: 84.50, vr: 0.12, dy: 11.8, pvp: 0.92 },
  IRDM11: { nome: 'Iridium Recebíveis', seg: 'Papel', preco: 76.80, vr: -0.35, dy: 12.0, pvp: 0.88 },
  BCFF11: { nome: 'BTG Pactual FoF', seg: 'FoF', preco: 67.50, vr: -0.32, dy: 10.8, pvp: 0.82 },
  TGAR11: { nome: 'TG Ativo Real', seg: 'Híbrido', preco: 115.20, vr: 0.45, dy: 11.2, pvp: 0.95 },
  RZTR11: { nome: 'Riza Terrax', seg: 'Agro', preco: 90.20, vr: 0.52, dy: 10.5, pvp: 0.88 },
};

const FUNDOS = {
  '97929213000134': { nome: 'Alaska Black FIC FIA II', classe: 'Ações', gestor: 'Alaska Asset', rentMes: 2.15, rentAno: 18.5, rent12m: 22.8, rent24m: 45.2 },
  '11314664000130': { nome: 'SPX Nimitz FIC FIM', classe: 'Multimercado', gestor: 'SPX Capital', rentMes: 1.25, rentAno: 14.8, rent12m: 16.2, rent24m: 32.5 },
  '73232530000139': { nome: 'Verde FIC FIM', classe: 'Multimercado', gestor: 'Verde Asset', rentMes: 1.18, rentAno: 14.5, rent12m: 16.8, rent24m: 35.2 },
  '18391138000118': { nome: 'Kapitalo Kappa FIC FIM', classe: 'Multimercado', gestor: 'Kapitalo', rentMes: 0.95, rentAno: 12.5, rent12m: 14.8, rent24m: 28.5 },
  '06916384000173': { nome: 'Dynamo Cougar FIC FIA', classe: 'Ações', gestor: 'Dynamo', rentMes: 1.65, rentAno: 16.5, rent12m: 20.2, rent24m: 42.5 },
  '03319016000150': { nome: 'Atmos Ações FIC FIA', classe: 'Ações', gestor: 'Atmos Capital', rentMes: 1.78, rentAno: 17.2, rent12m: 21.5, rent24m: 44.8 },
};

async function fetchBCB() {
  const result = { focus: {}, sgs: {} };
  const year = new Date().getFullYear() + 1;
  for (const ind of ['Selic', 'IPCA', 'PIB Total', 'Câmbio']) {
    try {
      const url = 'https://olinda.bcb.gov.br/olinda/servico/Expectativas/versao/v1/odata/ExpectativasMercadoAnuais?$filter=Indicador%20eq%20%27' + encodeURIComponent(ind) + '%27%20and%20DataReferencia%20eq%20%27' + year + '%27&$orderby=Data%20desc&$top=1&$format=json';
      const r = await fetch(url);
      const d = await r.json();
      if (d.value && d.value[0]) result.focus[ind] = d.value[0].Mediana;
    } catch(e) {}
  }
  try {
    const r = await fetch('https://api.bcb.gov.br/dados/serie/bcdata.sgs.4189/dados/ultimos/1?formato=json');
    const d = await r.json();
    if (d && d[0]) result.sgs.CDI = parseFloat(d[0].valor);
  } catch(e) {}
  return result;
}

function gerarHistorico(patrimonio) {
  const meses = [];
  const hoje = new Date();
  let carteira = patrimonio * 0.4, ibov = 100, cdi = 100;
  for (let i = 24; i >= 0; i--) {
    const d = new Date(hoje); d.setMonth(d.getMonth() - i);
    carteira *= (1 + (0.8 + Math.random() * 2.5) / 100);
    ibov *= (1 + (-0.5 + Math.random() * 1.5) / 100);
    cdi *= (1 + (0.9 + Math.random() * 0.3) / 100);
    meses.push({ 
      mes: d.toLocaleDateString('pt-BR', { month: 'short', year: '2-digit' }), 
      carteira: Number(((carteira / (patrimonio * 0.4) - 1) * 100).toFixed(1)), 
      ibov: Number(((ibov / 100 - 1) * 100).toFixed(1)), 
      cdi: Number(((cdi / 100 - 1) * 100).toFixed(1)) 
    });
  }
  return meses;
}

export default function Home() {
  const [portfolio, setPortfolio] = useState([{ id: 1, produto: '', taxa: '', tributacao: 'ISENTO', prazo: '', valor: '' }]);
  const [client, setClient] = useState({ nome: '', idade: '', estadoCivil: 'Casado', perfilRisco: 'Moderado', horizonte: 'Longo Prazo' });
  const [acoes, setAcoes] = useState([]);
  const [fiis, setFiis] = useState([]);
  const [fundos, setFundos] = useState([]);
  const [inputs, setInputs] = useState({ ticker: '', qtdAcao: '100', fii: '', qtdFii: '100', cnpj: '', valorFundo: '' });
  const [msg, setMsg] = useState({ text: '', type: '' });
  const [generating, setGenerating] = useState(false);
  const [bcbData, setBcbData] = useState({ focus: {}, sgs: {} });
  const [view, setView] = useState('dashboard');
  const [logoPreview, setLogoPreview] = useState(null);
  const [menuOpen, setMenuOpen] = useState(null);
  const [compFundos, setCompFundos] = useState([]);
  const [compAcoes, setCompAcoes] = useState([]);
  const [calcRF, setCalcRF] = useState({ valor: '100000', taxa: '14.25', periodo: '24', tipo: 'cdi' });
  const logoRef = useRef(null);

  useEffect(function() { fetchBCB().then(setBcbData); }, []);
  
  function showMsg(text, type) { setMsg({ text: text, type: type || 'error' }); setTimeout(function() { setMsg({ text: '', type: '' }); }, 4000); }

  function addRowRF() { setPortfolio([...portfolio, { id: Date.now(), produto: '', taxa: '', tributacao: 'ISENTO', prazo: '', valor: '' }]); }
  function removeRowRF(id) { if (portfolio.length > 1) setPortfolio(portfolio.filter(function(p) { return p.id !== id; })); }
  function updateRowRF(id, k, v) { setPortfolio(portfolio.map(function(p) { return p.id === id ? { ...p, [k]: v } : p; })); }

  function addAcao() {
    var t = inputs.ticker.toUpperCase().trim();
    if (!t) return;
    if (acoes.find(function(a) { return a.ticker === t; })) { showMsg(t + ' já na carteira'); return; }
    var data = ACOES[t];
    if (data) {
      var qtd = parseInt(inputs.qtdAcao) || 100;
      setAcoes([...acoes, { ticker: t, nome: data.nome, setor: data.setor, preco: data.preco, vr: data.vr, dy: data.dy, quantidade: qtd, valorTotal: data.preco * qtd }]);
      setInputs(function(p) { return { ...p, ticker: '', qtdAcao: '100' }; });
      showMsg(t + ' adicionado!', 'success');
    } else showMsg('Ticker não encontrado. Ex: PETR4, VALE3, ITUB4');
  }

  function addFII() {
    var t = inputs.fii.toUpperCase().trim();
    if (!t) return;
    if (fiis.find(function(f) { return f.ticker === t; })) { showMsg(t + ' já na carteira'); return; }
    var data = FIIS[t];
    if (data) {
      var qtd = parseInt(inputs.qtdFii) || 100;
      setFiis([...fiis, { ticker: t, nome: data.nome, seg: data.seg, preco: data.preco, vr: data.vr, dy: data.dy, quantidade: qtd, valorTotal: data.preco * qtd }]);
      setInputs(function(p) { return { ...p, fii: '', qtdFii: '100' }; });
      showMsg(t + ' adicionado!', 'success');
    } else showMsg('FII não encontrado. Ex: HGLG11, XPLG11, MXRF11');
  }

  function addFundo() {
    var c = inputs.cnpj.replace(/\D/g, '');
    if (c.length < 14) { showMsg('CNPJ inválido'); return; }
    if (fundos.find(function(f) { return f.cnpj === c; })) { showMsg('Fundo já na carteira'); return; }
    var data = FUNDOS[c];
    if (data) {
      setFundos([...fundos, { cnpj: c, nome: data.nome, classe: data.classe, gestor: data.gestor, rentMes: data.rentMes, rentAno: data.rentAno, rent12m: data.rent12m, rent24m: data.rent24m, valorInvestido: parseNum(inputs.valorFundo) || 10000 }]);
      setInputs(function(p) { return { ...p, cnpj: '', valorFundo: '' }; });
      showMsg(data.nome + ' adicionado!', 'success');
    } else showMsg('CNPJ não encontrado. Ex: 97929213000134');
  }

  var totalRF = portfolio.reduce(function(s, p) { return s + parseNum(p.valor); }, 0);
  var totalAcoes = acoes.reduce(function(s, a) { return s + a.valorTotal; }, 0);
  var totalFIIs = fiis.reduce(function(s, f) { return s + f.valorTotal; }, 0);
  var totalFundos = fundos.reduce(function(s, f) { return s + f.valorInvestido; }, 0);
  var patrimonio = totalRF + totalAcoes + totalFIIs + totalFundos;
  var ativosRF = portfolio.filter(function(p) { return p.produto && parseNum(p.valor) > 0; });
  var percRF = patrimonio > 0 ? Math.round((totalRF / patrimonio) * 100) : 0;
  var percRV = patrimonio > 0 ? Math.round((totalAcoes / patrimonio) * 100) : 0;
  var percFIIs = patrimonio > 0 ? Math.round((totalFIIs / patrimonio) * 100) : 0;
  var percFundos = patrimonio > 0 ? Math.round((totalFundos / patrimonio) * 100) : 0;
  var isentos = ativosRF.filter(function(p) { return p.tributacao === 'ISENTO'; }).reduce(function(s, p) { return s + parseNum(p.valor); }, 0) + totalFIIs;
  var percIsento = patrimonio > 0 ? Math.round((isentos / patrimonio) * 100) : 0;
  var volatilidade = 2.01 + (percRV * 0.08);
  var rentabilidade = 12.5 + (percRV * 0.15) + (percFIIs * 0.1);
  var riscoRetorno = volatilidade > 0 ? rentabilidade / volatilidade : 0;
  var totalAtivos = ativosRF.length + acoes.length + fiis.length + fundos.length;
  var isValid = totalAtivos > 0 && patrimonio > 0;

  var pieData = [
    { name: 'Renda Fixa', value: totalRF, color: '#f97316' },
    { name: 'Ações', value: totalAcoes, color: '#22c55e' },
    { name: 'FIIs', value: totalFIIs, color: '#3b82f6' },
    { name: 'Fundos', value: totalFundos, color: '#a855f7' },
  ].filter(function(d) { return d.value > 0; });

  var historico = useMemo(function() { return gerarHistorico(patrimonio || 100000); }, [patrimonio]);

  var projecoes = useMemo(function() {
    var anos = [2025, 2026, 2027, 2028, 2029, 2030, 2031];
    var taxas = { otimista: [0.155, 0.14, 0.13, 0.12, 0.115, 0.11, 0.105], base: [0.145, 0.12, 0.105, 0.10, 0.10, 0.10, 0.10], conservador: [0.125, 0.105, 0.09, 0.085, 0.08, 0.08, 0.08] };
    var o = patrimonio || 100000, b = patrimonio || 100000, c = patrimonio || 100000;
    return anos.map(function(ano, i) { if (i > 0) { o *= (1 + taxas.otimista[i]); b *= (1 + taxas.base[i]); c *= (1 + taxas.conservador[i]); } return { ano: ano, otimista: Math.round(o), base: Math.round(b), conservador: Math.round(c) }; });
  }, [patrimonio]);

  var resultadoRF = useMemo(function() {
    var v = parseNum(calcRF.valor), t = parseNum(calcRF.taxa) / 100, p = parseInt(calcRF.periodo) || 12;
    var mensal = t / 12;
    var montante = v;
    var evolucao = [{ mes: 0, valor: v }];
    for (var i = 1; i <= p; i++) { montante *= (1 + mensal); if (i % 6 === 0 || i === p) evolucao.push({ mes: i, valor: Math.round(montante) }); }
    var rendimento = montante - v;
    var ir = p <= 6 ? 0.225 : p <= 12 ? 0.20 : p <= 24 ? 0.175 : 0.15;
    var irValor = calcRF.tipo === 'isento' ? 0 : rendimento * ir;
    return { montante: Math.round(montante), rendimento: Math.round(rendimento), ir: Math.round(irValor), liquido: Math.round(montante - irValor), evolucao: evolucao, aliquota: ir * 100 };
  }, [calcRF]);

  var dadosCompFundos = useMemo(function() { return compFundos.map(function(cnpj) { var f = FUNDOS[cnpj]; return f ? { cnpj: cnpj, nome: f.nome.substring(0, 18), mes: f.rentMes, r12m: f.rent12m, r24m: f.rent24m } : null; }).filter(Boolean); }, [compFundos]);
  var dadosCompAcoes = useMemo(function() { return compAcoes.map(function(t) { var a = ACOES[t]; return a ? { ticker: t, nome: a.nome.substring(0, 14), preco: a.preco, vr: a.vr, dy: a.dy, pl: a.pl, pvp: a.pvp } : null; }).filter(Boolean); }, [compAcoes]);

  async function gerarPDF() {
    setGenerating(true);
    try {
      var jsPDFModule = await import('jspdf');
      var jsPDF = jsPDFModule.jsPDF;
      await import('jspdf-autotable');
      var pdf = new jsPDF('p', 'mm', 'a4');
      var W = pdf.internal.pageSize.getWidth(), H = pdf.internal.pageSize.getHeight(), M = 15;
      var y = 0;

      var NAVY = [26, 35, 50], GOLD = [201, 169, 97], WHITE = [255, 255, 255], LIGHT = [248, 250, 252], GRAY = [100, 116, 139], SUCCESS = [16, 185, 129], DANGER = [239, 68, 68];
      var dataAtual = new Date().toLocaleDateString('pt-BR', { weekday: 'long', day: '2-digit', month: 'long', year: 'numeric' });
      var projFinal = projecoes[projecoes.length - 1];

      function drawHeader() {
        pdf.setFillColor(NAVY[0], NAVY[1], NAVY[2]); pdf.rect(0, 0, W, 32, 'F');
        pdf.setFillColor(GOLD[0], GOLD[1], GOLD[2]); pdf.rect(0, 32, W, 1.5, 'F');
        pdf.setFillColor(GOLD[0], GOLD[1], GOLD[2]); pdf.roundedRect(M, 8, 12, 12, 2, 2, 'F');
        pdf.setTextColor(NAVY[0], NAVY[1], NAVY[2]); pdf.setFontSize(10); pdf.setFont('helvetica', 'bold'); pdf.text('D', M + 4, 16);
        pdf.setTextColor(WHITE[0], WHITE[1], WHITE[2]); pdf.setFontSize(16); pdf.text('DAMA', M + 16, 14);
        pdf.setFontSize(7); pdf.setTextColor(GOLD[0], GOLD[1], GOLD[2]); pdf.text('PRIVATE BANKING', M + 16, 20);
        pdf.setTextColor(WHITE[0], WHITE[1], WHITE[2]); pdf.setFontSize(11); pdf.setFont('helvetica', 'bold'); pdf.text('RELATÓRIO DE PORTFÓLIO', W / 2, 13, { align: 'center' });
        pdf.setFontSize(9); pdf.setFont('helvetica', 'normal'); pdf.text(client.nome || 'Cliente', W / 2, 20, { align: 'center' });
        pdf.setFontSize(7); pdf.setTextColor(180, 180, 180); pdf.text(dataAtual, W - M, 14, { align: 'right' }); pdf.text('Perfil: ' + client.perfilRisco, W - M, 20, { align: 'right' });
        y = 42;
      }

      function drawFooter(pn, tp) {
        pdf.setFillColor(NAVY[0], NAVY[1], NAVY[2]); pdf.rect(0, H - 12, W, 12, 'F');
        pdf.setFillColor(GOLD[0], GOLD[1], GOLD[2]); pdf.rect(0, H - 12, W, 0.5, 'F');
        pdf.setTextColor(WHITE[0], WHITE[1], WHITE[2]); pdf.setFontSize(6); pdf.text('DAMA Investimentos | Dados: BCB, B3 | Este relatório é meramente informativo', M, H - 5);
        pdf.setTextColor(GOLD[0], GOLD[1], GOLD[2]); pdf.text(pn + '/' + tp, W - M, H - 5, { align: 'right' });
      }

      function newPage() { pdf.addPage(); drawHeader(); }
      function checkY(need) { if (y + need > H - 20) { newPage(); return true; } return false; }
      function sectionTitle(title) { checkY(15); pdf.setFillColor(GOLD[0], GOLD[1], GOLD[2]); pdf.rect(M, y, 1.5, 8, 'F'); pdf.setTextColor(NAVY[0], NAVY[1], NAVY[2]); pdf.setFontSize(11); pdf.setFont('helvetica', 'bold'); pdf.text(title, M + 5, y + 6); y += 12; }

      drawHeader();
      pdf.setTextColor(NAVY[0], NAVY[1], NAVY[2]); pdf.setFontSize(14); pdf.setFont('helvetica', 'bold'); pdf.text('RESUMO EXECUTIVO', M, y); y += 10;

      var cardW = (W - M * 2 - 9) / 4, cardH = 22;
      var cards = [[fmtK(patrimonio), 'PATRIMÔNIO TOTAL', totalAtivos + ' ativos', NAVY], [fmtK(totalRF), 'RENDA FIXA', ativosRF.length + ' títulos', [249, 115, 22]], [fmtK(totalAcoes + totalFIIs), 'RENDA VARIÁVEL', (acoes.length + fiis.length) + ' papéis', [34, 197, 94]], [fmtK(totalFundos), 'FUNDOS', fundos.length + ' fundos', [168, 85, 247]]];
      cards.forEach(function(card, i) {
        var x = M + i * (cardW + 3);
        pdf.setFillColor(card[3][0], card[3][1], card[3][2]); pdf.roundedRect(x, y, cardW, cardH, 2, 2, 'F');
        pdf.setTextColor(WHITE[0], WHITE[1], WHITE[2]); pdf.setFontSize(6); pdf.setFont('helvetica', 'bold'); pdf.text(card[1], x + 3, y + 5);
        pdf.setFontSize(card[0].length > 14 ? 9 : 11); pdf.text(card[0], x + 3, y + 13);
        pdf.setFontSize(6); pdf.setFont('helvetica', 'normal'); pdf.text(card[2], x + 3, y + 18);
      });
      y += cardH + 10;

      var colW = (W - M * 2 - 6) / 2;
      pdf.setFillColor(LIGHT[0], LIGHT[1], LIGHT[2]); pdf.roundedRect(M, y, colW, 35, 2, 2, 'F');
      pdf.setTextColor(NAVY[0], NAVY[1], NAVY[2]); pdf.setFontSize(9); pdf.setFont('helvetica', 'bold'); pdf.text('PERFIL DO INVESTIDOR', M + 4, y + 7);
      var py = y + 12;
      [['Nome', client.nome || 'N/D'], ['Idade', client.idade ? client.idade + ' anos' : 'N/D'], ['Estado Civil', client.estadoCivil], ['Perfil de Risco', client.perfilRisco], ['Horizonte', client.horizonte]].forEach(function(item) {
        pdf.setTextColor(GRAY[0], GRAY[1], GRAY[2]); pdf.setFontSize(7); pdf.setFont('helvetica', 'normal'); pdf.text(item[0] + ':', M + 4, py);
        pdf.setTextColor(NAVY[0], NAVY[1], NAVY[2]); pdf.setFont('helvetica', 'bold'); pdf.text(item[1], M + 30, py); py += 4.5;
      });

      var mx = M + colW + 6;
      pdf.setFillColor(LIGHT[0], LIGHT[1], LIGHT[2]); pdf.roundedRect(mx, y, colW, 35, 2, 2, 'F');
      pdf.setTextColor(NAVY[0], NAVY[1], NAVY[2]); pdf.setFontSize(9); pdf.setFont('helvetica', 'bold'); pdf.text('INDICADORES DA CARTEIRA', mx + 4, y + 7);
      py = y + 12;
      [['Volatilidade Estimada', volatilidade.toFixed(2) + '% a.a'], ['Rentabilidade Projetada', rentabilidade.toFixed(2) + '% a.a'], ['Índice Risco/Retorno', riscoRetorno.toFixed(2)], ['Ativos Isentos de IR', percIsento + '%'], ['Economia Tributária Est.', fmtK(isentos * 0.15)]].forEach(function(item) {
        pdf.setTextColor(GRAY[0], GRAY[1], GRAY[2]); pdf.setFontSize(7); pdf.setFont('helvetica', 'normal'); pdf.text(item[0] + ':', mx + 4, py);
        pdf.setTextColor(NAVY[0], NAVY[1], NAVY[2]); pdf.setFont('helvetica', 'bold'); pdf.text(item[1], mx + 50, py); py += 4.5;
      });
      y += 42;

      sectionTitle('ALOCAÇÃO POR CLASSE DE ATIVOS');
      [[totalRF, percRF, 'Renda Fixa', [249, 115, 22]], [totalAcoes, percRV, 'Ações', [34, 197, 94]], [totalFIIs, percFIIs, 'Fundos Imobiliários', [59, 130, 246]], [totalFundos, percFundos, 'Fundos de Investimento', [168, 85, 247]]].filter(function(a) { return a[0] > 0; }).forEach(function(a) {
        pdf.setTextColor(NAVY[0], NAVY[1], NAVY[2]); pdf.setFontSize(8); pdf.text(a[2], M, y + 3);
        pdf.setFillColor(230, 230, 230); pdf.roundedRect(M + 45, y, W - M * 2 - 75, 5, 1, 1, 'F');
        var fillW = Math.max((a[1] / 100) * (W - M * 2 - 75), 2);
        pdf.setFillColor(a[3][0], a[3][1], a[3][2]); pdf.roundedRect(M + 45, y, fillW, 5, 1, 1, 'F');
        pdf.setTextColor(GRAY[0], GRAY[1], GRAY[2]); pdf.setFontSize(7); pdf.text(fmt(a[0]), W - M - 25, y + 3.5);
        pdf.setTextColor(NAVY[0], NAVY[1], NAVY[2]); pdf.setFont('helvetica', 'bold'); pdf.text(a[1] + '%', W - M, y + 3.5, { align: 'right' });
        y += 8;
      });

      newPage();
      var tableStyle = { theme: 'plain', styles: { fontSize: 7, cellPadding: 2.5, textColor: NAVY }, headStyles: { fillColor: NAVY, textColor: WHITE, fontStyle: 'bold', fontSize: 6 }, footStyles: { fillColor: LIGHT, fontStyle: 'bold', textColor: NAVY }, alternateRowStyles: { fillColor: [250, 250, 250] }, margin: { left: M, right: M } };

      if (ativosRF.length > 0) {
        sectionTitle('CARTEIRA DE RENDA FIXA');
        pdf.autoTable({ startY: y, head: [['Produto', 'Taxa', 'Tributação', 'Prazo', 'Valor']], body: ativosRF.map(function(p) { return [p.produto, p.taxa, p.tributacao, p.prazo || '-', fmt(parseNum(p.valor))]; }), foot: [['', '', '', 'TOTAL', fmt(totalRF)]], theme: 'plain', styles: tableStyle.styles, headStyles: tableStyle.headStyles, footStyles: tableStyle.footStyles, alternateRowStyles: tableStyle.alternateRowStyles, margin: tableStyle.margin, columnStyles: { 4: { halign: 'right' } } });
        y = pdf.lastAutoTable.finalY + 10;
      }

      if (acoes.length > 0) {
        checkY(40); sectionTitle('CARTEIRA DE AÇÕES');
        pdf.autoTable({ startY: y, head: [['Ticker', 'Empresa', 'Setor', 'Qtd', 'Preço', 'Var.', 'Total']], body: acoes.map(function(a) { return [a.ticker, a.nome, a.setor, a.quantidade, fmt(a.preco), { content: pct(a.vr), styles: { textColor: a.vr >= 0 ? SUCCESS : DANGER } }, fmt(a.valorTotal)]; }), foot: [['', '', '', '', '', 'TOTAL', fmt(totalAcoes)]], theme: 'plain', styles: tableStyle.styles, headStyles: tableStyle.headStyles, footStyles: tableStyle.footStyles, alternateRowStyles: tableStyle.alternateRowStyles, margin: tableStyle.margin, columnStyles: { 0: { fontStyle: 'bold' }, 6: { halign: 'right' } } });
        y = pdf.lastAutoTable.finalY + 10;
      }

      if (fiis.length > 0) {
        checkY(40); sectionTitle('FUNDOS IMOBILIÁRIOS');
        pdf.autoTable({ startY: y, head: [['Ticker', 'Fundo', 'Segmento', 'Qtd', 'Preço', 'DY', 'Total']], body: fiis.map(function(f) { return [f.ticker, f.nome, f.seg, f.quantidade, fmt(f.preco), { content: f.dy.toFixed(1) + '%', styles: { textColor: SUCCESS } }, fmt(f.valorTotal)]; }), foot: [['', '', '', '', '', 'TOTAL', fmt(totalFIIs)]], theme: 'plain', styles: tableStyle.styles, headStyles: tableStyle.headStyles, footStyles: tableStyle.footStyles, alternateRowStyles: tableStyle.alternateRowStyles, margin: tableStyle.margin, columnStyles: { 0: { fontStyle: 'bold' }, 6: { halign: 'right' } } });
        y = pdf.lastAutoTable.finalY + 10;
      }

      if (fundos.length > 0) {
        checkY(45); sectionTitle('FUNDOS DE INVESTIMENTO');
        pdf.autoTable({ startY: y, head: [['Fundo', 'Classe', 'Gestor', 'Mês', '12M', 'Valor']], body: fundos.map(function(f) { return [f.nome.length > 28 ? f.nome.substring(0, 28) + '...' : f.nome, f.classe, f.gestor, { content: pct(f.rentMes), styles: { textColor: f.rentMes >= 0 ? SUCCESS : DANGER } }, { content: pct(f.rent12m), styles: { textColor: f.rent12m >= 0 ? SUCCESS : DANGER } }, fmt(f.valorInvestido)]; }), foot: [['', '', '', '', 'TOTAL', fmt(totalFundos)]], theme: 'plain', styles: tableStyle.styles, headStyles: tableStyle.headStyles, footStyles: tableStyle.footStyles, alternateRowStyles: tableStyle.alternateRowStyles, margin: tableStyle.margin, columnStyles: { 0: { cellWidth: 55 }, 5: { halign: 'right' } } });
        y = pdf.lastAutoTable.finalY + 10;
      }

      newPage();
      sectionTitle('CENÁRIO MACROECONÔMICO');
      pdf.setTextColor(GRAY[0], GRAY[1], GRAY[2]); pdf.setFontSize(7); pdf.text('Fonte: Banco Central do Brasil - Boletim Focus', M, y); y += 8;
      pdf.setTextColor(NAVY[0], NAVY[1], NAVY[2]); pdf.setFontSize(10); pdf.setFont('helvetica', 'bold'); pdf.text('BRASIL', M, y); y += 6;

      var mw = (W - M * 2 - 12) / 5;
      [['SELIC', (bcbData.focus.Selic || 15) + '%', 'Meta 2025'], ['IPCA', (bcbData.focus.IPCA || 4.4) + '%', 'Proj. 2025'], ['PIB', (bcbData.focus['PIB Total'] || 2.0) + '%', 'Proj. 2025'], ['CDI', ((bcbData.sgs.CDI || 14.25).toFixed(2)) + '%', 'Atual'], ['CÂMBIO', 'R$ ' + (bcbData.focus['Câmbio'] || 5.80), 'USD Proj.']].forEach(function(m, i) {
        var x = M + i * (mw + 3);
        pdf.setFillColor(LIGHT[0], LIGHT[1], LIGHT[2]); pdf.roundedRect(x, y, mw, 20, 2, 2, 'F');
        pdf.setFillColor(GOLD[0], GOLD[1], GOLD[2]); pdf.rect(x, y, mw, 1, 'F');
        pdf.setTextColor(GRAY[0], GRAY[1], GRAY[2]); pdf.setFontSize(6); pdf.setFont('helvetica', 'bold'); pdf.text(m[0], x + 3, y + 6);
        pdf.setTextColor(NAVY[0], NAVY[1], NAVY[2]); pdf.setFontSize(11); pdf.text(m[1], x + 3, y + 13);
        pdf.setTextColor(GRAY[0], GRAY[1], GRAY[2]); pdf.setFontSize(5); pdf.setFont('helvetica', 'normal'); pdf.text(m[2], x + 3, y + 17);
      });
      y += 28;

      sectionTitle('PROJEÇÃO DE CRESCIMENTO PATRIMONIAL (2025-2031)');
      var chartH = 45, barW = 18, gap = 4, startX = M + 10, maxVal = projFinal.otimista;
      projecoes.forEach(function(p, i) {
        var x = startX + i * (barW + gap);
        var h1 = (p.otimista / maxVal) * chartH, h2 = (p.base / maxVal) * chartH, h3 = (p.conservador / maxVal) * chartH;
        pdf.setFillColor(SUCCESS[0], SUCCESS[1], SUCCESS[2]); pdf.rect(x, y + chartH - h1, barW / 3 - 1, h1, 'F');
        pdf.setFillColor(59, 130, 246); pdf.rect(x + barW / 3, y + chartH - h2, barW / 3 - 1, h2, 'F');
        pdf.setFillColor(251, 191, 36); pdf.rect(x + 2 * barW / 3, y + chartH - h3, barW / 3 - 1, h3, 'F');
        pdf.setTextColor(GRAY[0], GRAY[1], GRAY[2]); pdf.setFontSize(7); pdf.text(String(p.ano), x + barW / 2, y + chartH + 5, { align: 'center' });
      });
      y += chartH + 10;

      [['Otimista', SUCCESS], ['Base', [59, 130, 246]], ['Conservador', [251, 191, 36]]].forEach(function(l, i) {
        pdf.setFillColor(l[1][0], l[1][1], l[1][2]); pdf.rect(M + i * 40, y, 6, 3, 'F');
        pdf.setTextColor(GRAY[0], GRAY[1], GRAY[2]); pdf.setFontSize(7); pdf.text(l[0], M + i * 40 + 8, y + 2.5);
      });
      y += 10;

      var sw = (W - M * 2 - 8) / 3;
      [[projFinal.otimista, 'CENÁRIO OTIMISTA', SUCCESS], [projFinal.base, 'CENÁRIO BASE', [59, 130, 246]], [projFinal.conservador, 'CENÁRIO CONSERVADOR', [251, 191, 36]]].forEach(function(s, i) {
        var x = M + i * (sw + 4);
        pdf.setFillColor(s[2][0], s[2][1], s[2][2]); pdf.roundedRect(x, y, sw, 22, 2, 2, 'F');
        pdf.setTextColor(WHITE[0], WHITE[1], WHITE[2]); pdf.setFontSize(6); pdf.setFont('helvetica', 'bold'); pdf.text(s[1], x + 4, y + 6);
        pdf.setFontSize(12); pdf.text(fmtK(s[0]), x + 4, y + 14);
        var growth = '+' + ((s[0] / patrimonio - 1) * 100).toFixed(0) + '%';
        pdf.setFontSize(9); pdf.text(growth, x + sw - 4, y + 14, { align: 'right' });
      });
      y += 30;

      newPage();
      sectionTitle('ANÁLISE TRIBUTÁRIA');
      pdf.setFillColor(209, 250, 229); pdf.roundedRect(M, y, W - M * 2, 22, 2, 2, 'F');
      pdf.setFillColor(SUCCESS[0], SUCCESS[1], SUCCESS[2]); pdf.rect(M, y, 3, 22, 'F');
      pdf.setTextColor(6, 95, 70); pdf.setFontSize(11); pdf.setFont('helvetica', 'bold'); pdf.text(percIsento + '% do patrimônio em ativos isentos de IR', M + 8, y + 8);
      pdf.setFontSize(8); pdf.setFont('helvetica', 'normal'); pdf.text('Valor em ativos isentos: ' + fmt(isentos), M + 8, y + 14);
      pdf.text('Economia tributária estimada: ' + fmt(isentos * 0.15) + ' por ano', M + 8, y + 19);
      y += 30;

      sectionTitle('RECOMENDAÇÕES ESTRATÉGICAS');
      ['Manter diversificação entre classes de ativos para redução de volatilidade da carteira', 'Priorizar alocação em títulos isentos (CRI, CRA, LCI, LCA, FIIs) para otimização tributária', 'Revisar alocação trimestralmente ou em eventos significativos de mercado', 'Considerar aumento gradual em renda variável conforme perfil e horizonte de investimento', 'Manter reserva de emergência equivalente a 6-12 meses de despesas fora desta carteira'].forEach(function(r, i) {
        pdf.setFillColor(LIGHT[0], LIGHT[1], LIGHT[2]); pdf.circle(M + 3, y + 2, 2, 'F');
        pdf.setTextColor(NAVY[0], NAVY[1], NAVY[2]); pdf.setFontSize(7); pdf.setFont('helvetica', 'bold'); pdf.text(String(i + 1), M + 2, y + 3);
        pdf.setFont('helvetica', 'normal'); pdf.setFontSize(8); pdf.text(r, M + 10, y + 3);
        y += 8;
      });
      y += 8;

      checkY(30);
      pdf.setFillColor(254, 243, 199); pdf.roundedRect(M, y, W - M * 2, 25, 2, 2, 'F');
      pdf.setFillColor(GOLD[0], GOLD[1], GOLD[2]); pdf.rect(M, y, 3, 25, 'F');
      pdf.setTextColor(146, 64, 14); pdf.setFontSize(9); pdf.setFont('helvetica', 'bold'); pdf.text('DISCLAIMER', M + 8, y + 7);
      pdf.setFontSize(7); pdf.setFont('helvetica', 'normal');
      var disc = 'Este relatório tem caráter meramente informativo e não constitui oferta, solicitação ou recomendação de compra ou venda de qualquer instrumento financeiro. Rentabilidade passada não representa garantia de resultados futuros. Os investimentos apresentados estão sujeitos a riscos de mercado e podem resultar em perdas.';
      pdf.text(pdf.splitTextToSize(disc, W - M * 2 - 16), M + 8, y + 12);

      var tp = pdf.internal.getNumberOfPages();
      for (var i = 1; i <= tp; i++) { pdf.setPage(i); drawFooter(i, tp); }
      pdf.save('DAMA-Private-' + (client.nome || 'Portfolio') + '-' + new Date().toISOString().split('T')[0] + '.pdf');
      showMsg('Relatório Private Banking gerado!', 'success');
    } catch (e) { console.error(e); showMsg('Erro: ' + e.message); }
    setGenerating(false);
  }

  function Card(props) {
    return <div className={"bg-[#161b22] border border-[#30363d] rounded-xl p-5 " + (props.className || '')}>{props.children}</div>;
  }

  return (
    <div className="min-h-screen bg-[#0d1117] text-white">
      <aside className="fixed left-0 top-0 h-full w-56 bg-[#161b22] border-r border-[#30363d] p-4 flex flex-col overflow-y-auto">
        <div className="flex items-center gap-3 mb-6 pb-4 border-b border-[#30363d]">
          <div className="w-10 h-10 rounded-lg flex items-center justify-center bg-[#c9a961]"><span className="font-bold text-[#1a2332]">D</span></div>
          <div><p className="font-bold text-white">DAMA</p><p className="text-[10px] text-[#c9a961]">PRIVATE BANKING</p></div>
        </div>
        <nav className="flex-1 space-y-1">
          <button onClick={function() { setView('dashboard'); }} className={"w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition " + (view === 'dashboard' ? 'bg-[#c9a961]/20 text-[#c9a961]' : 'text-[#8b949e] hover:text-white hover:bg-[#21262d]')}>📈 Dashboard</button>
          <button onClick={function() { setView('carteira'); }} className={"w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition " + (view === 'carteira' ? 'bg-[#c9a961]/20 text-[#c9a961]' : 'text-[#8b949e] hover:text-white hover:bg-[#21262d]')}>💼 Renda Fixa</button>
          <button onClick={function() { setView('acoes'); }} className={"w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition " + (view === 'acoes' ? 'bg-[#c9a961]/20 text-[#c9a961]' : 'text-[#8b949e] hover:text-white hover:bg-[#21262d]')}>📊 Ações</button>
          <button onClick={function() { setView('fiis'); }} className={"w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition " + (view === 'fiis' ? 'bg-[#c9a961]/20 text-[#c9a961]' : 'text-[#8b949e] hover:text-white hover:bg-[#21262d]')}>🏢 FIIs</button>
          <button onClick={function() { setView('fundos'); }} className={"w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition " + (view === 'fundos' ? 'bg-[#c9a961]/20 text-[#c9a961]' : 'text-[#8b949e] hover:text-white hover:bg-[#21262d]')}>🏦 Fundos</button>
          <button onClick={function() { setView('calcRF'); }} className={"w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition " + (view === 'calcRF' ? 'bg-[#c9a961]/20 text-[#c9a961]' : 'text-[#8b949e] hover:text-white hover:bg-[#21262d]')}>🧮 Calculadora RF</button>
          <button onClick={function() { setView('config'); }} className={"w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition " + (view === 'config' ? 'bg-[#c9a961]/20 text-[#c9a961]' : 'text-[#8b949e] hover:text-white hover:bg-[#21262d]')}>⚙️ Configurações</button>
        </nav>
        <button onClick={gerarPDF} disabled={!isValid || generating} className={"w-full py-3 rounded-lg font-semibold text-sm transition mt-4 " + (isValid && !generating ? 'bg-[#c9a961] hover:bg-[#d4b872] text-[#1a2332]' : 'bg-[#21262d] text-[#484f58]')}>{generating ? '⏳ Gerando...' : '📄 Gerar PDF Private'}</button>
      </aside>

      <main className="ml-56 p-6">
        {msg.text && <div className={"mb-4 p-3 rounded-lg text-sm border " + (msg.type === 'success' ? 'bg-emerald-900/30 text-emerald-400 border-emerald-800' : 'bg-red-900/30 text-red-400 border-red-800')}>{msg.text}</div>}

        {view === 'dashboard' && (
          <div className="space-y-6">
            <div className="grid grid-cols-3 gap-6">
              <Card className="col-span-2">
                <h2 className="text-lg font-semibold mb-4 text-[#c9a961]">Sua Carteira</h2>
                <div className="flex items-center gap-8">
                  <div className="relative">
                    <ResponsiveContainer width={200} height={200}><PieChart><Pie data={pieData} cx="50%" cy="50%" innerRadius={60} outerRadius={85} dataKey="value" stroke="none">{pieData.map(function(e, i) { return <Cell key={i} fill={e.color} />; })}</Pie></PieChart></ResponsiveContainer>
                    <div className="absolute inset-0 flex items-center justify-center flex-col"><p className="text-2xl font-bold">{fmtK(patrimonio)}</p><p className="text-xs text-[#8b949e]">{totalAtivos} ativos</p></div>
                  </div>
                  <div className="flex-1 grid grid-cols-2 gap-3">
                    <div className="bg-[#21262d] rounded-lg p-3"><div className="flex items-center gap-2 mb-1"><span>💰</span><span className="text-xs text-[#8b949e]">Patrimônio</span></div><p className="font-bold">{fmt(patrimonio)}</p></div>
                    <div className="bg-[#21262d] rounded-lg p-3"><div className="flex items-center gap-2 mb-1"><span>⚖️</span><span className="text-xs text-[#8b949e]">Risco/Retorno</span></div><p className="font-bold">{riscoRetorno.toFixed(2)}</p></div>
                    <div className="bg-[#21262d] rounded-lg p-3"><div className="flex items-center gap-2 mb-1"><span>📉</span><span className="text-xs text-[#8b949e]">Volatilidade</span></div><p className="font-bold">{volatilidade.toFixed(2)}%</p></div>
                    <div className="bg-[#21262d] rounded-lg p-3"><div className="flex items-center gap-2 mb-1"><span>📈</span><span className="text-xs text-[#8b949e]">Rentabilidade</span></div><p className="font-bold">{rentabilidade.toFixed(2)}%</p></div>
                  </div>
                </div>
              </Card>
              <Card>
                <h3 className="text-sm font-semibold mb-4 text-[#8b949e]">ALOCAÇÃO</h3>
                <div className="mb-3"><div className="flex justify-between text-sm mb-1"><span className="text-[#8b949e]">Renda Fixa</span><span className="font-bold">{percRF}%</span></div><div className="h-1.5 bg-[#21262d] rounded-full"><div className="h-full rounded-full bg-[#f97316]" style={{ width: percRF + '%' }}></div></div></div>
                <div className="mb-3"><div className="flex justify-between text-sm mb-1"><span className="text-[#8b949e]">Ações</span><span className="font-bold">{percRV}%</span></div><div className="h-1.5 bg-[#21262d] rounded-full"><div className="h-full rounded-full bg-[#22c55e]" style={{ width: percRV + '%' }}></div></div></div>
                <div className="mb-3"><div className="flex justify-between text-sm mb-1"><span className="text-[#8b949e]">FIIs</span><span className="font-bold">{percFIIs}%</span></div><div className="h-1.5 bg-[#21262d] rounded-full"><div className="h-full rounded-full bg-[#3b82f6]" style={{ width: percFIIs + '%' }}></div></div></div>
                <div className="mb-3"><div className="flex justify-between text-sm mb-1"><span className="text-[#8b949e]">Fundos</span><span className="font-bold">{percFundos}%</span></div><div className="h-1.5 bg-[#21262d] rounded-full"><div className="h-full rounded-full bg-[#a855f7]" style={{ width: percFundos + '%' }}></div></div></div>
                <div className="mt-4 pt-4 border-t border-[#30363d]"><p className="text-xs text-[#8b949e]">Patrimônio Total</p><p className="text-2xl font-bold text-[#c9a961]">{fmt(patrimonio)}</p></div>
              </Card>
            </div>
            <Card>
              <h2 className="text-lg font-semibold text-[#c9a961] mb-4">Histórico Teórico</h2>
              <ResponsiveContainer width="100%" height={220}><LineChart data={historico}><XAxis dataKey="mes" tick={{ fill: '#8b949e', fontSize: 10 }} axisLine={false} /><YAxis tick={{ fill: '#8b949e', fontSize: 10 }} axisLine={false} /><Tooltip contentStyle={{ background: '#21262d', border: '1px solid #30363d', borderRadius: 8 }} /><Line type="monotone" dataKey="carteira" stroke="#3b82f6" strokeWidth={2} dot={false} /><Line type="monotone" dataKey="ibov" stroke="#f97316" strokeWidth={1.5} dot={false} /><Line type="monotone" dataKey="cdi" stroke="#22c55e" strokeWidth={1.5} dot={false} /></LineChart></ResponsiveContainer>
            </Card>
          </div>
        )}

        {view === 'carteira' && (
          <Card>
            <div className="flex justify-between items-center mb-4"><h2 className="text-lg font-semibold text-[#c9a961]">💼 Renda Fixa</h2><button onClick={addRowRF} className="text-sm text-[#c9a961] hover:underline">+ Adicionar</button></div>
            <div className="space-y-2">{portfolio.map(function(item) {
              return <div key={item.id} className="grid grid-cols-6 gap-3 items-center">
                <input type="text" value={item.produto} onChange={function(e) { updateRowRF(item.id, 'produto', e.target.value.toUpperCase()); }} placeholder="CRA VALE 2030" className="col-span-2 bg-[#21262d] border border-[#30363d] rounded-lg px-3 py-2 text-sm" />
                <input type="text" value={item.taxa} onChange={function(e) { updateRowRF(item.id, 'taxa', e.target.value); }} placeholder="CDI + 2%" className="bg-[#21262d] border border-[#30363d] rounded-lg px-3 py-2 text-sm" />
                <select value={item.tributacao} onChange={function(e) { updateRowRF(item.id, 'tributacao', e.target.value); }} className={"rounded-lg px-3 py-2 text-sm font-medium border " + (item.tributacao === 'ISENTO' ? 'bg-emerald-900/40 text-emerald-400 border-emerald-800' : 'bg-amber-900/40 text-amber-400 border-amber-800')}><option>ISENTO</option><option>REGRESSIVA</option></select>
                <input type="text" value={item.valor} onChange={function(e) { updateRowRF(item.id, 'valor', e.target.value); }} placeholder="100.000" className="bg-[#21262d] border border-[#30363d] rounded-lg px-3 py-2 text-sm text-right" />
                <button onClick={function() { removeRowRF(item.id); }} disabled={portfolio.length === 1} className="text-[#8b949e] hover:text-red-400 disabled:opacity-30 justify-self-center">✕</button>
              </div>;
            })}</div>
            <div className="mt-4 pt-4 border-t border-[#30363d] flex justify-end"><span className="text-[#8b949e] mr-2">Total:</span><span className="text-xl font-bold text-[#c9a961]">{fmt(totalRF)}</span></div>
          </Card>
        )}

        {view === 'acoes' && (
          <Card>
            <h2 className="text-lg font-semibold text-[#c9a961] mb-4">📈 Ações</h2>
            <div className="flex gap-3 mb-4">
              <input type="text" value={inputs.ticker} onChange={function(e) { setInputs(function(p) { return { ...p, ticker: e.target.value.toUpperCase() }; }); }} placeholder="Ex: PETR4" className="flex-1 bg-[#21262d] border border-[#30363d] rounded-lg px-3 py-2 text-sm" />
              <input type="number" value={inputs.qtdAcao} onChange={function(e) { setInputs(function(p) { return { ...p, qtdAcao: e.target.value }; }); }} className="w-24 bg-[#21262d] border border-[#30363d] rounded-lg px-3 py-2 text-sm text-center" />
              <button onClick={addAcao} className="px-5 py-2 bg-[#c9a961] hover:bg-[#d4b872] text-[#1a2332] rounded-lg text-sm font-medium">Adicionar</button>
            </div>
            {acoes.length > 0 && <table className="w-full text-sm"><thead><tr className="text-[#8b949e] text-xs border-b border-[#30363d]"><th className="text-left py-2">Ticker</th><th className="text-left">Empresa</th><th className="text-right">Qtd</th><th className="text-right">Preço</th><th className="text-right">Var.</th><th className="text-right">Total</th><th></th></tr></thead><tbody>{acoes.map(function(a) { return <tr key={a.ticker} className="border-b border-[#21262d]"><td className="py-2 font-bold text-[#c9a961]">{a.ticker}</td><td className="text-[#8b949e]">{a.nome}</td><td className="text-right">{a.quantidade}</td><td className="text-right">{fmt(a.preco)}</td><td className={"text-right " + (a.vr >= 0 ? 'text-emerald-400' : 'text-red-400')}>{pct(a.vr)}</td><td className="text-right font-medium">{fmt(a.valorTotal)}</td><td><button onClick={function() { setAcoes(acoes.filter(function(x) { return x.ticker !== a.ticker; })); }} className="text-[#8b949e] hover:text-red-400 ml-2">✕</button></td></tr>; })}</tbody><tfoot><tr className="border-t border-[#30363d]"><td colSpan="5" className="py-2 text-right font-bold">TOTAL</td><td className="text-right font-bold text-[#c9a961]">{fmt(totalAcoes)}</td><td></td></tr></tfoot></table>}
          </Card>
        )}

        {view === 'fiis' && (
          <Card>
            <h2 className="text-lg font-semibold text-[#c9a961] mb-4">🏢 Fundos Imobiliários</h2>
            <div className="flex gap-3 mb-4">
              <input type="text" value={inputs.fii} onChange={function(e) { setInputs(function(p) { return { ...p, fii: e.target.value.toUpperCase() }; }); }} placeholder="Ex: HGLG11" className="flex-1 bg-[#21262d] border border-[#30363d] rounded-lg px-3 py-2 text-sm" />
              <input type="number" value={inputs.qtdFii} onChange={function(e) { setInputs(function(p) { return { ...p, qtdFii: e.target.value }; }); }} className="w-24 bg-[#21262d] border border-[#30363d] rounded-lg px-3 py-2 text-sm text-center" />
              <button onClick={addFII} className="px-5 py-2 bg-[#c9a961] hover:bg-[#d4b872] text-[#1a2332] rounded-lg text-sm font-medium">Adicionar</button>
            </div>
            {fiis.length > 0 && <table className="w-full text-sm"><thead><tr className="text-[#8b949e] text-xs border-b border-[#30363d]"><th className="text-left py-2">Ticker</th><th className="text-left">Fundo</th><th className="text-right">Qtd</th><th className="text-right">DY</th><th className="text-right">Total</th><th></th></tr></thead><tbody>{fiis.map(function(f) { return <tr key={f.ticker} className="border-b border-[#21262d]"><td className="py-2 font-bold text-[#c9a961]">{f.ticker}</td><td className="text-[#8b949e]">{f.nome}</td><td className="text-right">{f.quantidade}</td><td className="text-right text-emerald-400">{f.dy}%</td><td className="text-right font-medium">{fmt(f.valorTotal)}</td><td><button onClick={function() { setFiis(fiis.filter(function(x) { return x.ticker !== f.ticker; })); }} className="text-[#8b949e] hover:text-red-400 ml-2">✕</button></td></tr>; })}</tbody><tfoot><tr className="border-t border-[#30363d]"><td colSpan="4" className="py-2 text-right font-bold">TOTAL</td><td className="text-right font-bold text-[#c9a961]">{fmt(totalFIIs)}</td><td></td></tr></tfoot></table>}
          </Card>
        )}

        {view === 'fundos' && (
          <Card>
            <h2 className="text-lg font-semibold text-[#c9a961] mb-4">🏦 Fundos de Investimento</h2>
            <div className="flex gap-3 mb-4">
              <input type="text" value={inputs.cnpj} onChange={function(e) { setInputs(function(p) { return { ...p, cnpj: e.target.value }; }); }} placeholder="CNPJ (ex: 97929213000134)" className="flex-1 bg-[#21262d] border border-[#30363d] rounded-lg px-3 py-2 text-sm" />
              <input type="text" value={inputs.valorFundo} onChange={function(e) { setInputs(function(p) { return { ...p, valorFundo: e.target.value }; }); }} placeholder="Valor" className="w-32 bg-[#21262d] border border-[#30363d] rounded-lg px-3 py-2 text-sm" />
              <button onClick={addFundo} className="px-5 py-2 bg-[#c9a961] hover:bg-[#d4b872] text-[#1a2332] rounded-lg text-sm font-medium">Buscar</button>
            </div>
            {fundos.length > 0 && <div className="space-y-3">{fundos.map(function(f) { return <div key={f.cnpj} className="bg-[#21262d] rounded-lg p-4 border border-[#30363d]"><div className="flex justify-between"><div><p className="font-bold text-[#c9a961]">{f.nome}</p><p className="text-[#8b949e] text-xs">{f.classe} | {f.gestor}</p></div><button onClick={function() { setFundos(fundos.filter(function(x) { return x.cnpj !== f.cnpj; })); }} className="text-[#8b949e] hover:text-red-400">✕</button></div><div className="grid grid-cols-4 gap-4 mt-3 text-xs"><div>Mês: <span className="text-emerald-400">{pct(f.rentMes)}</span></div><div>Ano: <span className="text-emerald-400">{pct(f.rentAno)}</span></div><div>12M: <span className="text-emerald-400">{pct(f.rent12m)}</span></div><div>Valor: <span className="font-bold">{fmt(f.valorInvestido)}</span></div></div></div>; })}<div className="flex justify-end pt-3 border-t border-[#30363d]"><span className="text-[#8b949e] mr-2">Total:</span><span className="text-xl font-bold text-[#c9a961]">{fmt(totalFundos)}</span></div></div>}
          </Card>
        )}

        {view === 'calcRF' && (
          <div className="grid grid-cols-2 gap-6">
            <Card>
              <h2 className="text-lg font-semibold text-[#c9a961] mb-4">🧮 Calculadora de Renda Fixa</h2>
              <div className="space-y-4">
                <div><label className="text-[#8b949e] text-xs">Valor Inicial (R$)</label><input type="text" value={calcRF.valor} onChange={function(e) { setCalcRF(function(p) { return { ...p, valor: e.target.value }; }); }} className="w-full bg-[#21262d] border border-[#30363d] rounded-lg px-3 py-2 text-sm mt-1" /></div>
                <div><label className="text-[#8b949e] text-xs">Taxa Anual (%)</label><input type="text" value={calcRF.taxa} onChange={function(e) { setCalcRF(function(p) { return { ...p, taxa: e.target.value }; }); }} className="w-full bg-[#21262d] border border-[#30363d] rounded-lg px-3 py-2 text-sm mt-1" /></div>
                <div><label className="text-[#8b949e] text-xs">Período (meses)</label><input type="text" value={calcRF.periodo} onChange={function(e) { setCalcRF(function(p) { return { ...p, periodo: e.target.value }; }); }} className="w-full bg-[#21262d] border border-[#30363d] rounded-lg px-3 py-2 text-sm mt-1" /></div>
                <div><label className="text-[#8b949e] text-xs">Tipo</label><select value={calcRF.tipo} onChange={function(e) { setCalcRF(function(p) { return { ...p, tipo: e.target.value }; }); }} className="w-full bg-[#21262d] border border-[#30363d] rounded-lg px-3 py-2 text-sm mt-1"><option value="cdi">CDB/LC (Tributado)</option><option value="isento">LCI/LCA/CRI/CRA (Isento)</option></select></div>
              </div>
            </Card>
            <Card>
              <h3 className="text-lg font-semibold text-[#c9a961] mb-4">Resultado</h3>
              <div className="space-y-3">
                <div className="flex justify-between p-3 bg-[#21262d] rounded-lg border border-[#30363d]"><span className="text-[#8b949e]">Montante Bruto</span><span className="font-bold">{fmt(resultadoRF.montante)}</span></div>
                <div className="flex justify-between p-3 bg-[#21262d] rounded-lg border border-[#30363d]"><span className="text-[#8b949e]">Rendimento</span><span className="font-bold text-emerald-400">{fmt(resultadoRF.rendimento)}</span></div>
                <div className="flex justify-between p-3 bg-[#21262d] rounded-lg border border-[#30363d]"><span className="text-[#8b949e]">IR ({resultadoRF.aliquota}%)</span><span className="font-bold text-red-400">-{fmt(resultadoRF.ir)}</span></div>
                <div className="flex justify-between p-3 bg-[#c9a961]/20 rounded-lg border border-[#c9a961]/50"><span className="text-[#c9a961]">Valor Líquido</span><span className="font-bold text-[#c9a961] text-lg">{fmt(resultadoRF.liquido)}</span></div>
              </div>
            </Card>
          </div>
        )}

        {view === 'config' && (
          <Card className="max-w-xl">
            <h2 className="text-lg font-semibold text-[#c9a961] mb-4">⚙️ Configurações do Cliente</h2>
            <div className="space-y-4">
              <div><label className="text-[#8b949e] text-xs">Nome Completo</label><input type="text" value={client.nome} onChange={function(e) { setClient(function(p) { return { ...p, nome: e.target.value }; }); }} placeholder="João da Silva" className="w-full bg-[#21262d] border border-[#30363d] rounded-lg px-3 py-2 text-sm mt-1" /></div>
              <div className="grid grid-cols-2 gap-4">
                <div><label className="text-[#8b949e] text-xs">Idade</label><input type="number" value={client.idade} onChange={function(e) { setClient(function(p) { return { ...p, idade: e.target.value }; }); }} placeholder="45" className="w-full bg-[#21262d] border border-[#30363d] rounded-lg px-3 py-2 text-sm mt-1" /></div>
                <div><label className="text-[#8b949e] text-xs">Estado Civil</label><select value={client.estadoCivil} onChange={function(e) { setClient(function(p) { return { ...p, estadoCivil: e.target.value }; }); }} className="w-full bg-[#21262d] border border-[#30363d] rounded-lg px-3 py-2 text-sm mt-1"><option>Solteiro</option><option>Casado</option><option>Divorciado</option><option>Viúvo</option></select></div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div><label className="text-[#8b949e] text-xs">Perfil de Risco</label><select value={client.perfilRisco} onChange={function(e) { setClient(function(p) { return { ...p, perfilRisco: e.target.value }; }); }} className="w-full bg-[#21262d] border border-[#30363d] rounded-lg px-3 py-2 text-sm mt-1"><option>Conservador</option><option>Moderado</option><option>Arrojado</option><option>Agressivo</option></select></div>
                <div><label className="text-[#8b949e] text-xs">Horizonte</label><select value={client.horizonte} onChange={function(e) { setClient(function(p) { return { ...p, horizonte: e.target.value }; }); }} className="w-full bg-[#21262d] border border-[#30363d] rounded-lg px-3 py-2 text-sm mt-1"><option>Curto Prazo</option><option>Médio Prazo</option><option>Longo Prazo</option></select></div>
              </div>
            </div>
          </Card>
        )}
      </main>
    </div>
  );
}
