let chartFaturamento = null;
let chartAgendamentos = null;

async function carregarDashboard() {
  try {
    const dados = await apiRequest("/Relatorios/dashboard");
    atualizarCards(dados);
    renderizarGraficoFaturamento(dados);
    renderizarGraficoAgendamentos(dados);
    renderizarPendentesHoje(dados.pendentesHoje || []);
    renderizarPendentesSemana(dados.pendentesSemana || []);
    await carregarProdutosBaixa();
  } catch (error) {
    console.error("Erro ao carregar dashboard:", error);
  }
}

// ─── Cards ─────────────────────────────────────────────────────────────────────
function atualizarCards(d) {
  setText("agendamentosHoje",     d.agendamentosHoje   ?? "-");
  setText("agendamentosMes",      d.agendamentosMes    ?? "-");
  setText("faturamentoHoje",      formatCurrency(d.faturamentoHoje  ?? 0));
  setText("faturamentoMes",       formatCurrency(d.faturamentoMes   ?? 0));
  setText("produtosBaixoEstoque", d.produtosBaixoEstoque ?? "-");
  setText("totalEstoque",         (d.totalEstoque ?? 0).toLocaleString("pt-BR"));
  setText("totalBaixoEstoque",    d.produtosBaixoEstoque ?? 0);
}

function setText(id, val) {
  const el = document.getElementById(id);
  if (el) el.textContent = val;
}

// ─── Gráfico Faturamento (doughnut) ───────────────────────────────────────────
function renderizarGraficoFaturamento(d) {
  const hoje   = d.faturamentoHoje    ?? 0;
  const semana = Math.max(0, (d.faturamentoSemana ?? 0) - hoje);
  const mes    = Math.max(0, (d.faturamentoMes    ?? 0) - (d.faturamentoSemana ?? 0));
  const total  = hoje + semana + mes;

  const canvasEl = document.getElementById("chartFaturamento");
  if (!canvasEl) return;

  if (chartFaturamento) { chartFaturamento.destroy(); chartFaturamento = null; }

  if (total === 0) {
    canvasEl.parentElement.innerHTML = '<p class="text-muted text-center py-4 small">Sem faturamento registrado.</p>';
    document.getElementById("legendaFaturamento").innerHTML = "";
    return;
  }

  const labels = ["Hoje", "Esta semana", "Restante do mês"];
  const values = [hoje, semana, mes];
  const colors = ["#0dcaf0", "#0d6efd", "#6c757d"];
  const pct = (v) => total > 0 ? ((v / total) * 100).toFixed(1) + "%" : "0%";

  chartFaturamento = new Chart(canvasEl.getContext("2d"), {
    type: "doughnut",
    data: {
      labels,
      datasets: [{ data: values, backgroundColor: colors, borderColor: "#fff", borderWidth: 2 }],
    },
    options: {
      cutout: "65%",
      plugins: {
        legend: { display: false },
        tooltip: { callbacks: { label: (c) => " " + formatCurrency(c.raw) + " (" + pct(c.raw) + ")" } },
      },
    },
  });

  document.getElementById("legendaFaturamento").innerHTML = labels.map((l, i) => `
    <div class="d-flex justify-content-between align-items-center mb-1">
      <span><span style="display:inline-block;width:10px;height:10px;border-radius:2px;background:${colors[i]};margin-right:5px"></span>${l}</span>
      <span class="fw-semibold">${formatCurrency(values[i])} <span class="text-muted">(${pct(values[i])})</span></span>
    </div>`).join("");
}

// ─── Gráfico Agendamentos por status (doughnut) ────────────────────────────────
function renderizarGraficoAgendamentos(d) {
  const porStatus = d.porStatus ?? [];
  const total = porStatus.reduce((s, x) => s + x.quantidade, 0);

  const canvasEl = document.getElementById("chartAgendamentos");
  if (!canvasEl) return;

  if (chartAgendamentos) { chartAgendamentos.destroy(); chartAgendamentos = null; }

  if (total === 0) {
    canvasEl.parentElement.innerHTML = '<p class="text-muted text-center py-4 small">Sem agendamentos no mês.</p>';
    document.getElementById("legendaAgendamentos").innerHTML = "";
    return;
  }

  const coresStatus = { Agendado: "#0d6efd", Concluido: "#198754", Cancelado: "#dc3545" };
  const labels = porStatus.map(s => s.status);
  const values = porStatus.map(s => s.quantidade);
  const colors = labels.map(l => coresStatus[l] || "#adb5bd");
  const pct = (v) => total > 0 ? ((v / total) * 100).toFixed(1) + "%" : "0%";

  chartAgendamentos = new Chart(canvasEl.getContext("2d"), {
    type: "doughnut",
    data: {
      labels,
      datasets: [{ data: values, backgroundColor: colors, borderColor: "#fff", borderWidth: 2 }],
    },
    options: {
      cutout: "65%",
      plugins: {
        legend: { display: false },
        tooltip: { callbacks: { label: (c) => " " + c.raw + " agend. (" + pct(c.raw) + ")" } },
      },
    },
  });

  document.getElementById("legendaAgendamentos").innerHTML = porStatus.map((s, i) => `
    <div class="d-flex justify-content-between align-items-center mb-1">
      <span><span style="display:inline-block;width:10px;height:10px;border-radius:2px;background:${colors[i]};margin-right:5px"></span>${s.status}</span>
      <span class="fw-semibold">${s.quantidade} <span class="text-muted">(${pct(s.quantidade)})</span></span>
    </div>`).join("");
}

// ─── Pendentes Hoje ────────────────────────────────────────────────────────────
function renderizarPendentesHoje(lista) {
  setText("badgePendentesHoje", lista.length);
  const container = document.getElementById("pendentesHojeList");
  if (!container) return;

  if (lista.length === 0) {
    container.innerHTML = '<p class="text-muted text-center py-3 mb-0 small">Nenhum agendamento pendente para hoje.</p>';
    return;
  }

  container.innerHTML = lista.map(a => `
    <div class="list-group-item list-group-item-action border-0 border-bottom py-2">
      <div class="d-flex justify-content-between align-items-center">
        <div>
          <div class="fw-semibold">${a.nomeCliente}</div>
          <small class="text-muted">
            <i class="bi bi-clock me-1"></i>${horaStr(a.dataHora)}
            &nbsp;·&nbsp;${a.servico}
            &nbsp;·&nbsp;${formatCurrency(a.valor)}
          </small>
        </div>
        <span class="badge bg-warning text-dark ms-2">Pendente</span>
      </div>
    </div>`).join("");
}

// ─── Pendentes da Semana ───────────────────────────────────────────────────────
function renderizarPendentesSemana(lista) {
  setText("badgePendentesSemana", lista.length);
  const container = document.getElementById("pendentesSemanaList");
  if (!container) return;

  if (lista.length === 0) {
    container.innerHTML = '<p class="text-muted text-center py-3 mb-0 small">Nenhum pendente para o restante da semana.</p>';
    return;
  }

  container.innerHTML = lista.map(a => `
    <div class="list-group-item list-group-item-action border-0 border-bottom py-2">
      <div class="d-flex justify-content-between align-items-center">
        <div>
          <div class="fw-semibold">${a.nomeCliente}</div>
          <small class="text-muted">
            <i class="bi bi-calendar3 me-1"></i>${dataHoraStr(a.dataHora)}
            &nbsp;·&nbsp;${a.servico}
            &nbsp;·&nbsp;${formatCurrency(a.valor)}
          </small>
        </div>
        <span class="badge bg-primary ms-2">Agendado</span>
      </div>
    </div>`).join("");
}

// ─── Produtos em Baixo Estoque ─────────────────────────────────────────────────
async function carregarProdutosBaixa() {
  try {
    const produtos = await apiRequest("/Produtos/baixo-estoque?limite=15");
    const container = document.getElementById("produtosBaixaList");
    if (!container) return;

    if (produtos.length === 0) {
      container.innerHTML = '<p class="text-muted text-center py-3 mb-0 small">Todos os produtos estão com estoque OK.</p>';
      return;
    }

    container.innerHTML = `
      <div class="table-responsive">
        <table class="table table-sm table-hover mb-0">
          <thead class="table-light">
            <tr><th>Produto</th><th>Categoria</th><th class="text-center">Estoque</th><th class="text-center">Status</th></tr>
          </thead>
          <tbody>
            ${produtos.map(p => `
              <tr>
                <td>${p.nome}</td>
                <td class="text-muted">${p.categoria}</td>
                <td class="text-center fw-bold">${p.quantidadeEstoque}</td>
                <td class="text-center">
                  <span class="badge bg-${p.quantidadeEstoque === 0 ? "danger" : "warning text-dark"}">
                    ${p.quantidadeEstoque === 0 ? "Sem estoque" : "Baixo"}
                  </span>
                </td>
              </tr>`).join("")}
          </tbody>
        </table>
      </div>`;
  } catch (err) {
    console.error("Erro ao carregar produtos:", err);
  }
}

// ─── Helpers ──────────────────────────────────────────────────────────────────
function horaStr(dateStr) {
  return new Date(dateStr).toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });
}

function dataHoraStr(dateStr) {
  const d = new Date(dateStr);
  const dias = ["Dom","Seg","Ter","Qua","Qui","Sex","Sáb"];
  return dias[d.getDay()] + " " +
    d.toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit" }) +
    " " + d.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });
}

// ─── Init ──────────────────────────────────────────────────────────────────────
carregarDashboard();
setInterval(carregarDashboard, 300000);
