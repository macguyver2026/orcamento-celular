// Inicializar ícones
lucide.createIcons();

// Elementos da UI
const navItems = document.querySelectorAll('.nav-item');
const views = document.querySelectorAll('.view');
const formVisita = document.getElementById('form-visita');
const dataInput = document.getElementById('data');
const visitasContainer = document.getElementById('visitas-list');
const totalValorEl = document.getElementById('total-valor');

// Filtros
const filterStart = document.getElementById('filter-start');
const filterEnd = document.getElementById('filter-end');
const btnFilter = document.getElementById('btn-filter');

// Impressão e Envio
const btnPrint = document.getElementById('btn-print');
const btnWhatsapp = document.getElementById('btn-whatsapp');
const btnEmail = document.getElementById('btn-email');
const printTbody = document.getElementById('print-tbody');
const printTotal = document.getElementById('print-total');
const printPeriod = document.getElementById('print-period');

// Serviços Customizáveis
const servicoSelect = document.getElementById('servico');
const btnAddServico = document.getElementById('btn-add-servico');
let tiposServico = JSON.parse(localStorage.getItem('tiposServico')) || [
    'Elétrica', 'Marcenaria', 'Cozinha', 'Dormitório', 'Encanamento', 'Geral'
];

// Estado
let visitas = JSON.parse(localStorage.getItem('visitas')) || [];

// Setar data atual no formulário e filtros
const hoje = new Date().toISOString().split('T')[0];
dataInput.value = hoje;
filterStart.value = hoje;
filterEnd.value = hoje;

// Navegação entre abas
navItems.forEach(item => {
    item.addEventListener('click', () => {
        navItems.forEach(nav => nav.classList.remove('active'));
        item.classList.add('active');
        
        const targetId = item.getAttribute('data-target');
        views.forEach(view => {
            view.classList.remove('active');
            if(view.id === targetId) {
                view.classList.add('active');
            }
        });

        if(targetId === 'view-history') {
            renderVisitas();
        }
    });
});

// Renderizar Serviços no Select
function renderServicos() {
    let options = '<option value="" disabled selected>Selecione um serviço...</option>';
    tiposServico.forEach(s => {
        options += `<option value="${s}">${s}</option>`;
    });
    servicoSelect.innerHTML = options;
}
renderServicos();

// Adicionar Novo Serviço
btnAddServico.addEventListener('click', () => {
    const novoServico = prompt('Digite o nome do novo tipo de serviço:');
    if (novoServico && novoServico.trim() !== '') {
        const servicoFormatado = novoServico.trim();
        if (!tiposServico.includes(servicoFormatado)) {
            tiposServico.push(servicoFormatado);
            localStorage.setItem('tiposServico', JSON.stringify(tiposServico));
            renderServicos();
            servicoSelect.value = servicoFormatado;
        } else {
            alert('Este serviço já existe!');
        }
    }
});

// Salvar visita
formVisita.addEventListener('submit', (e) => {
    e.preventDefault();
    
    const novaVisita = {
        id: Date.now().toString(),
        cliente: document.getElementById('cliente').value,
        data: document.getElementById('data').value,
        servico: document.getElementById('servico').value,
        endereco: document.getElementById('endereco').value,
        valor: parseFloat(document.getElementById('valor').value),
        observacao: document.getElementById('observacao').value.trim()
    };

    visitas.push(novaVisita);
    salvarDados();
    
    // Limpar form (exceto data)
    document.getElementById('cliente').value = '';
    document.getElementById('servico').value = '';
    document.getElementById('endereco').value = '';
    document.getElementById('valor').value = '';
    document.getElementById('observacao').value = '';
    
    alert('Visita salva com sucesso!');
});

// Função para formatar moeda
function formatarMoeda(valor) {
    return valor.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

// Função para formatar data (YYYY-MM-DD para DD/MM/YYYY)
function formatarData(dataStr) {
    const [y, m, d] = dataStr.split('-');
    return `${d}/${m}/${y}`;
}

// Renderizar histórico e calcular somatória
function renderVisitas() {
    const start = filterStart.value;
    const end = filterEnd.value;
    
    let visitasFiltradas = visitas.filter(v => {
        if (start && end) {
            return v.data >= start && v.data <= end;
        }
        return true;
    });

    // Ordenar por data (mais recente primeiro)
    visitasFiltradas.sort((a, b) => new Date(b.data) - new Date(a.data));

    let html = '';
    let soma = 0;

    visitasFiltradas.forEach(v => {
        soma += v.valor;
        html += `
            <div class="list-item">
                <div class="item-header">
                    <span class="item-name">${v.cliente}</span>
                    <span class="item-val">${formatarMoeda(v.valor)}</span>
                </div>
                <div class="item-detail">
                    <i data-lucide="calendar"></i> ${formatarData(v.data)}
                </div>
                <div class="item-detail">
                    <i data-lucide="briefcase"></i> ${v.servico}
                </div>
                <div class="item-detail">
                    <i data-lucide="map-pin"></i> ${v.endereco}
                </div>
                ${v.observacao ? `<div class="item-observacao">
                    <i data-lucide="file-text"></i> <em>${v.observacao}</em>
                </div>` : ''}
                <div class="item-actions">
                    <button class="btn-delete" onclick="deletarVisita('${v.id}')">
                        <i data-lucide="trash-2"></i> Excluir
                    </button>
                </div>
            </div>
        `;
    });

    if (visitasFiltradas.length === 0) {
        html = '<p style="text-align:center; color:var(--text-muted); margin-top: 1rem;">Nenhuma visita encontrada neste período.</p>';
    }

    visitasContainer.innerHTML = html;
    totalValorEl.textContent = formatarMoeda(soma);
    lucide.createIcons();
    
    prepararImpressao(visitasFiltradas, soma, start, end);
}

// Deletar visita
window.deletarVisita = function(id) {
    if(confirm('Tem certeza que deseja excluir este orçamento?')) {
        visitas = visitas.filter(v => v.id !== id);
        salvarDados();
        renderVisitas();
    }
}

// Salvar no LocalStorage
function salvarDados() {
    localStorage.setItem('visitas', JSON.stringify(visitas));
}

// Evento de filtro
btnFilter.addEventListener('click', renderVisitas);

// Preparar dados para impressão
function prepararImpressao(visitasFiltradas, soma, start, end) {
    printPeriod.textContent = `Período: ${formatarData(start)} até ${formatarData(end)}`;
    
    let rows = '';
    visitasFiltradas.forEach(v => {
        rows += `
            <tr>
                <td>${formatarData(v.data)}</td>
                <td>${v.cliente}</td>
                <td>${v.servico}</td>
                <td>${v.endereco}</td>
                <td>${v.observacao || '-'}</td>
                <td>${formatarMoeda(v.valor)}</td>
            </tr>
        `;
    });
    
    printTbody.innerHTML = rows;
    printTotal.textContent = formatarMoeda(soma);
}

// Gerar Texto para Envio
function gerarTextoRelatorio() {
    const start = filterStart.value;
    const end = filterEnd.value;
    const periodo = `${formatarData(start)} até ${formatarData(end)}`;
    
    // Pega as visitas que estão filtradas e exibidas no momento
    let visitasFiltradas = visitas.filter(v => {
        if (start && end) {
            return v.data >= start && v.data <= end;
        }
        return true;
    });
    visitasFiltradas.sort((a, b) => new Date(b.data) - new Date(a.data));

    let soma = visitasFiltradas.reduce((acc, curr) => acc + curr.valor, 0);

    let texto = `*MR Ambientes*\nCNPJ: 41.617.809/0001-44\n\n*Relatório de Orçamentos*\nPeríodo: ${periodo}\n\n`;

    if (visitasFiltradas.length === 0) {
        texto += "Nenhuma visita neste período.\n";
    } else {
        visitasFiltradas.forEach(v => {
            texto += `- *Cliente:* ${v.cliente}\n`;
            texto += `  *Data:* ${formatarData(v.data)}\n`;
            texto += `  *Serviço:* ${v.servico}\n`;
            texto += `  *Endereço:* ${v.endereco}\n`;
            texto += `  *Valor:* ${formatarMoeda(v.valor)}\n`;
            if (v.observacao) {
                texto += `  *Obs:* ${v.observacao}\n`;
            }
            texto += `\n`;
        });
    }

    texto += `*TOTAL NO PERÍODO: ${formatarMoeda(soma)}*\n`;
    return texto;
}

// Imprimir
btnPrint.addEventListener('click', () => {
    window.print();
});

// Enviar via WhatsApp
btnWhatsapp.addEventListener('click', () => {
    const texto = gerarTextoRelatorio();
    const url = `https://api.whatsapp.com/send?text=${encodeURIComponent(texto)}`;
    window.open(url, '_blank');
});

// Enviar via E-mail
btnEmail.addEventListener('click', () => {
    const texto = gerarTextoRelatorio();
    const subject = encodeURIComponent('Relatório de Orçamentos - MR Ambientes');
    const body = encodeURIComponent(texto);
    window.location.href = `mailto:?subject=${subject}&body=${body}`;
});

// ═══════════════════════════════════════════
//  MÓDULO DE GRÁFICOS
// ═══════════════════════════════════════════

const MESES_PT = ['Jan','Fev','Mar','Abr','Mai','Jun','Jul','Ago','Set','Out','Nov','Dez'];
const MESES_FULL = ['Janeiro','Fevereiro','Março','Abril','Maio','Junho','Julho','Agosto','Setembro','Outubro','Novembro','Dezembro'];

let chartValueInst = null;
let chartCountInst = null;
let chartMode = 'monthly'; // 'monthly' | 'weekly'

const tabMonthly      = document.getElementById('tab-monthly');
const tabWeekly       = document.getElementById('tab-weekly');
const chartYearSel    = document.getElementById('chart-year-selector');
const chartMonthSel   = document.getElementById('chart-month-selector');
const chartYearInput  = document.getElementById('chart-year');
const chartMonthInput = document.getElementById('chart-month-pick');

// ── Inicializar seletores de ano / mês ──────────────────────────────
function initChartControls() {
    // Preencher anos disponíveis
    const anos = [...new Set(visitas.map(v => v.data.substring(0, 4)))].sort();
    const anoAtual = new Date().getFullYear().toString();
    if (!anos.includes(anoAtual)) anos.push(anoAtual);
    chartYearInput.innerHTML = anos.map(a =>
        `<option value="${a}" ${a === anoAtual ? 'selected' : ''}>${a}</option>`
    ).join('');

    // Mês atual como padrão
    const hoje2 = new Date();
    chartMonthInput.value = `${hoje2.getFullYear()}-${String(hoje2.getMonth()+1).padStart(2,'0')}`;
}

// ── Tabs ────────────────────────────────────────────────────────────
tabMonthly.addEventListener('click', () => {
    chartMode = 'monthly';
    tabMonthly.classList.add('active');
    tabWeekly.classList.remove('active');
    chartYearSel.style.display = '';
    chartMonthSel.style.display = 'none';
    document.getElementById('chart-title-value').textContent = 'Faturamento por Mês';
    document.getElementById('chart-title-count').textContent = 'Atendimentos por Mês';
    renderCharts();
});

tabWeekly.addEventListener('click', () => {
    chartMode = 'weekly';
    tabWeekly.classList.add('active');
    tabMonthly.classList.remove('active');
    chartYearSel.style.display = 'none';
    chartMonthSel.style.display = '';
    document.getElementById('chart-title-value').textContent = 'Faturamento por Semana';
    document.getElementById('chart-title-count').textContent = 'Atendimentos por Semana';
    renderCharts();
});

chartYearInput.addEventListener('change', renderCharts);
chartMonthInput.addEventListener('change', renderCharts);

// ── Renderizar gráficos ─────────────────────────────────────────────
function renderCharts() {
    if (chartMode === 'monthly') renderMonthly();
    else renderWeekly();
    renderStatCards();
}

// ── Dados mensais ───────────────────────────────────────────────────
function renderMonthly() {
    const ano = chartYearInput.value;
    const labels = MESES_PT;
    const valores = Array(12).fill(0);
    const contagens = Array(12).fill(0);

    visitas.forEach(v => {
        if (v.data.startsWith(ano)) {
            const mes = parseInt(v.data.substring(5, 7)) - 1;
            valores[mes] += v.valor;
            contagens[mes]++;
        }
    });

    buildChart('chartValue', labels, valores, 'Faturamento (R$)', '#3b82f6', 'R$ ');
    buildChart('chartCount', labels, contagens, 'Atendimentos', '#10b981', '', true);
}

// ── Dados semanais ──────────────────────────────────────────────────
function renderWeekly() {
    const [ano, mes] = chartMonthInput.value.split('-').map(Number);
    // Calcular semanas do mês (S1=dias 1-7, S2=8-14, S3=15-21, S4=22-28, S5=29+)
    const labels = ['Semana 1\n(1-7)', 'Semana 2\n(8-14)', 'Semana 3\n(15-21)', 'Semana 4\n(22-28)', 'Semana 5\n(29+)'];
    const valores = Array(5).fill(0);
    const contagens = Array(5).fill(0);

    const anoStr = String(ano);
    const mesStr = String(mes).padStart(2, '0');

    visitas.forEach(v => {
        if (!v.data.startsWith(`${anoStr}-${mesStr}`)) return;
        const dia = parseInt(v.data.substring(8, 10));
        let semana;
        if (dia <= 7)        semana = 0;
        else if (dia <= 14)  semana = 1;
        else if (dia <= 21)  semana = 2;
        else if (dia <= 28)  semana = 3;
        else                 semana = 4;
        valores[semana] += v.valor;
        contagens[semana]++;
    });

    // Remover semana 5 se não houver dados
    const labelsFinal = valores[4] === 0 && contagens[4] === 0
        ? labels.slice(0, 4) : labels;
    const valoresFinal  = valores[4]  === 0 && contagens[4] === 0 ? valores.slice(0,4)  : valores;
    const contagensFinal = contagens[4] === 0 && valores[4] === 0 ? contagens.slice(0,4) : contagens;

    buildChart('chartValue', labelsFinal, valoresFinal, 'Faturamento (R$)', '#8b5cf6', 'R$ ');
    buildChart('chartCount', labelsFinal, contagensFinal, 'Atendimentos', '#f59e0b', '', true);
}

// ── Construtor de gráfico genérico ──────────────────────────────────
function buildChart(canvasId, labels, data, label, color, prefix, isCount = false) {
    const ctx = document.getElementById(canvasId).getContext('2d');

    // Destruir instância anterior
    if (canvasId === 'chartValue' && chartValueInst) { chartValueInst.destroy(); chartValueInst = null; }
    if (canvasId === 'chartCount' && chartCountInst) { chartCountInst.destroy(); chartCountInst = null; }

    const maxVal = Math.max(...data, 1);
    const gradient = ctx.createLinearGradient(0, 0, 0, 220);
    gradient.addColorStop(0, color + 'cc');
    gradient.addColorStop(1, color + '22');

    const inst = new Chart(ctx, {
        type: 'bar',
        data: {
            labels,
            datasets: [{
                label,
                data,
                backgroundColor: data.map((v, i) =>
                    v === Math.max(...data) && v > 0 ? color : color + '88'
                ),
                borderColor: color,
                borderWidth: 2,
                borderRadius: 8,
                borderSkipped: false,
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { display: false },
                tooltip: {
                    callbacks: {
                        label: ctx => isCount
                            ? `${ctx.parsed.y} atendimento(s)`
                            : `R$ ${ctx.parsed.y.toLocaleString('pt-BR', {minimumFractionDigits:2})}`
                    }
                }
            },
            scales: {
                x: {
                    grid: { display: false },
                    ticks: { font: { size: 11 }, color: '#64748b' }
                },
                y: {
                    beginAtZero: true,
                    grid: { color: '#e2e8f011' },
                    ticks: {
                        color: '#64748b',
                        font: { size: 11 },
                        callback: v => isCount ? v : `R$ ${v.toLocaleString('pt-BR')}`
                    }
                }
            }
        }
    });

    if (canvasId === 'chartValue') chartValueInst = inst;
    else chartCountInst = inst;
}

// ── Stat Cards ──────────────────────────────────────────────────────
function renderStatCards() {
    // Total geral
    const totalGeral = visitas.reduce((s, v) => s + v.valor, 0);
    document.getElementById('stat-total-geral').textContent = formatarMoeda(totalGeral);
    document.getElementById('stat-total-visits').textContent = `${visitas.length} visita(s)`;

    // Melhor mês (de todos os tempos)
    const porMes = {};
    visitas.forEach(v => {
        const chave = v.data.substring(0, 7); // YYYY-MM
        porMes[chave] = (porMes[chave] || 0) + v.valor;
    });
    const melhorMesChave = Object.keys(porMes).sort((a, b) => porMes[b] - porMes[a])[0];
    if (melhorMesChave) {
        const [y, m] = melhorMesChave.split('-');
        document.getElementById('stat-best-month').textContent = `${MESES_FULL[parseInt(m)-1]} ${y}`;
        document.getElementById('stat-best-month-val').textContent = formatarMoeda(porMes[melhorMesChave]);
    } else {
        document.getElementById('stat-best-month').textContent = '—';
        document.getElementById('stat-best-month-val').textContent = 'R$ 0,00';
    }

    // Melhor semana (de todos os tempos)
    const porSemana = {};
    visitas.forEach(v => {
        const dia = parseInt(v.data.substring(8, 10));
        let semNum;
        if (dia <= 7)        semNum = 1;
        else if (dia <= 14)  semNum = 2;
        else if (dia <= 21)  semNum = 3;
        else if (dia <= 28)  semNum = 4;
        else                 semNum = 5;
        const chave = `${v.data.substring(0,7)}-S${semNum}`;
        porSemana[chave] = (porSemana[chave] || 0) + v.valor;
    });
    const melhorSemanaChave = Object.keys(porSemana).sort((a, b) => porSemana[b] - porSemana[a])[0];
    if (melhorSemanaChave) {
        // Formatar: "Jul 2025 • Semana 3"
        const [y, m, sem] = melhorSemanaChave.split('-');
        document.getElementById('stat-best-week').textContent =
            `${MESES_PT[parseInt(m)-1]} ${y} · ${sem.replace('S','Sem. ')}`;
        document.getElementById('stat-best-week-val').textContent = formatarMoeda(porSemana[melhorSemanaChave]);
    } else {
        document.getElementById('stat-best-week').textContent = '—';
        document.getElementById('stat-best-week-val').textContent = 'R$ 0,00';
    }
}

// ── Inicializar quando entrar na aba ────────────────────────────────
navItems.forEach(item => {
    item.addEventListener('click', () => {
        if (item.getAttribute('data-target') === 'view-charts') {
            initChartControls();
            renderCharts();
        }
    });
});

// ══════════════════════════════════════════════════════════════════

// PWA: Registrar Service Worker
if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        navigator.serviceWorker.register('./service-worker.js')
            .then(reg => console.log('Service Worker Registrado!', reg))
            .catch(err => console.error('Erro no Service Worker', err));
    });
}
