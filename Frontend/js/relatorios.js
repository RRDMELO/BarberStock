// Dados armazenados para exportação
let dadosFaturamento = null;
let dadosAtendimentos = [];
let dadosProdutosBaixa = [];

async function inicializar() {
  const hoje = new Date();
  const primeiroDiaMes = new Date(hoje.getFullYear(), hoje.getMonth(), 1);
  const ultimoDiaMes = new Date(hoje.getFullYear(), hoje.getMonth() + 1, 0);

  document.getElementById("dataInicio").value = primeiroDiaMes
    .toISOString()
    .split("T")[0];
  document.getElementById("dataFim").value = ultimoDiaMes
    .toISOString()
    .split("T")[0];

  await gerarRelatorio();
}

async function gerarRelatorio() {
  const dataInicio = document.getElementById("dataInicio").value;
  const dataFim = document.getElementById("dataFim").value;

  if (!dataInicio || !dataFim) {
    alert("Por favor, selecione o período");
    return;
  }

  document.getElementById("btnExportPdf").disabled = true;

  try {
    await Promise.all([
      carregarFaturamento(dataInicio, dataFim),
      carregarAtendimentos(dataInicio, dataFim),
      carregarProdutosBaixa(),
    ]);
    document.getElementById("btnExportPdf").disabled = false;
  } catch (error) {
    console.error("Erro ao gerar relatório:", error);
    alert("Erro ao gerar relatório: " + error.message);
  }
}

async function carregarFaturamento(dataInicio, dataFim) {
  try {
    const dados = await apiRequest(
      `/Relatorios/faturamento?dataInicio=${dataInicio}&dataFim=${dataFim}`,
    );

    dadosFaturamento = dados;

    document.getElementById("totalFaturamento").textContent = formatCurrency(
      dados.totalFaturamento,
    );
    document.getElementById("totalAtendimentos").textContent =
      dados.totalAtendimentos;
    document.getElementById("ticketMedio").textContent = formatCurrency(
      dados.ticketMedio,
    );

    renderizarServicos(dados.porServico);
  } catch (error) {
    console.error("Erro ao carregar faturamento:", error);
    throw error;
  }
}

function renderizarServicos(servicos) {
  const container = document.getElementById("servicosChart");

  if (!servicos || servicos.length === 0) {
    container.innerHTML =
      '<p class="text-muted text-center">Sem dados para exibir</p>';
    return;
  }

  const total = servicos.reduce((sum, s) => sum + s.total, 0);

  container.innerHTML = servicos
    .map((s) => {
      const percentual = total > 0 ? ((s.total / total) * 100).toFixed(1) : 0;
      return `
            <div class="mb-3">
                <div class="d-flex justify-content-between mb-1">
                    <span>${s.servico}</span>
                    <span class="fw-bold">${formatCurrency(s.total)} (${s.quantidade})</span>
                </div>
                <div class="progress" style="height: 20px;">
                    <div class="progress-bar bg-primary" role="progressbar"
                         style="width: ${percentual}%">
                        ${percentual}%
                    </div>
                </div>
            </div>
        `;
    })
    .join("");
}

async function carregarAtendimentos(dataInicio, dataFim) {
  try {
    const atendimentos = await apiRequest(
      `/Relatorios/atendimentos?dataInicio=${dataInicio}&dataFim=${dataFim}`,
    );

    dadosAtendimentos = atendimentos;

    const tbody = document.getElementById("atendimentosTable");

    if (atendimentos.length === 0) {
      tbody.innerHTML =
        '<tr><td colspan="5" class="text-center text-muted">Nenhum atendimento no período</td></tr>';
      return;
    }

    tbody.innerHTML = atendimentos
      .map(
        (a) => `
            <tr>
                <td>${formatDateTime(a.dataHora)}</td>
                <td>${a.clienteNome}</td>
                <td>${a.servico}</td>
                <td>${formatCurrency(a.valor)}</td>
                <td>
                    <span class="badge bg-${getStatusColor(a.status)}">${a.status}</span>
                </td>
            </tr>
        `,
      )
      .join("");
  } catch (error) {
    console.error("Erro ao carregar atendimentos:", error);
    throw error;
  }
}

async function carregarProdutosBaixa() {
  try {
    const produtos = await apiRequest("/Produtos/baixo-estoque?limite=10");

    dadosProdutosBaixa = produtos;

    const tbody = document.getElementById("produtosBaixaTable");

    if (produtos.length === 0) {
      tbody.innerHTML =
        '<tr><td colspan="3" class="text-center text-muted">Todos os produtos estão OK</td></tr>';
      return;
    }

    tbody.innerHTML = produtos
      .map(
        (p) => `
            <tr>
                <td>${p.nome}</td>
                <td>${p.categoria}</td>
                <td><span class="badge bg-danger">${p.quantidadeEstoque}</span></td>
            </tr>
        `,
      )
      .join("");
  } catch (error) {
    console.error("Erro ao carregar produtos:", error);
    throw error;
  }
}

function getStatusColor(status) {
  switch (status) {
    case "Agendado":
      return "primary";
    case "Concluido":
      return "success";
    case "Cancelado":
      return "danger";
    default:
      return "secondary";
  }
}

// ─── Geração de PDF ───────────────────────────────────────────────────────────

async function exportarPDF() {
  if (!dadosFaturamento) {
    alert("Gere o relatório primeiro antes de exportar.");
    return;
  }

  const dataInicio = document.getElementById("dataInicio").value;
  const dataFim = document.getElementById("dataFim").value;

  const btn = document.getElementById("btnExportPdf");
  btn.disabled = true;
  btn.innerHTML = '<span class="spinner-border spinner-border-sm me-1"></span> Gerando...';

  try {
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
    const pageW = doc.internal.pageSize.getWidth();
    let y = 0;

    // ── Cabeçalho ──────────────────────────────────────────────────────────
    doc.setFillColor(33, 37, 41);
    doc.rect(0, 0, pageW, 30, "F");

    doc.setTextColor(255, 255, 255);
    doc.setFontSize(18);
    doc.setFont("helvetica", "bold");
    doc.text("BarberStock", 14, 13);

    doc.setFontSize(10);
    doc.setFont("helvetica", "normal");
    doc.text("Relatorio Gerencial", 14, 22);

    const emitidoEm = new Date().toLocaleDateString("pt-BR", {
      day: "2-digit", month: "2-digit", year: "numeric",
      hour: "2-digit", minute: "2-digit",
    });
    doc.text("Emitido em: " + emitidoEm, pageW - 14, 22, { align: "right" });

    y = 40;

    // ── Período ────────────────────────────────────────────────────────────
    doc.setTextColor(80, 80, 80);
    doc.setFontSize(10);
    doc.setFont("helvetica", "normal");
    const di = new Date(dataInicio + "T00:00:00").toLocaleDateString("pt-BR");
    const df = new Date(dataFim + "T00:00:00").toLocaleDateString("pt-BR");
    doc.text("Periodo: " + di + " a " + df, 14, y);
    y += 8;

    // ── Cards de resumo ────────────────────────────────────────────────────
    const boxW = (pageW - 28 - 8) / 3;
    const cards = [
      { label: "Faturamento Total", value: formatCurrency(dadosFaturamento.totalFaturamento), color: [25, 135, 84] },
      { label: "Total de Atendimentos", value: String(dadosFaturamento.totalAtendimentos), color: [13, 110, 253] },
      { label: "Ticket Medio", value: formatCurrency(dadosFaturamento.ticketMedio), color: [220, 130, 0] },
    ];

    cards.forEach((card, i) => {
      const bx = 14 + i * (boxW + 4);
      doc.setFillColor(248, 249, 250);
      doc.setDrawColor(card.color[0], card.color[1], card.color[2]);
      doc.setLineWidth(0.5);
      doc.roundedRect(bx, y, boxW, 20, 2, 2, "FD");

      doc.setTextColor(100, 100, 100);
      doc.setFontSize(8);
      doc.setFont("helvetica", "normal");
      doc.text(card.label, bx + boxW / 2, y + 7, { align: "center" });

      doc.setTextColor(card.color[0], card.color[1], card.color[2]);
      doc.setFontSize(12);
      doc.setFont("helvetica", "bold");
      doc.text(card.value, bx + boxW / 2, y + 15, { align: "center" });
    });

    y += 28;

    // ── Serviços por categoria ─────────────────────────────────────────────
    if (dadosFaturamento.porServico && dadosFaturamento.porServico.length > 0) {
      doc.setTextColor(33, 37, 41);
      doc.setFontSize(11);
      doc.setFont("helvetica", "bold");
      doc.text("Servicos por Categoria", 14, y);
      y += 2;

      doc.autoTable({
        startY: y,
        head: [["Servico / Tipo", "Qtd. Atendimentos", "Total (R$)"]],
        body: dadosFaturamento.porServico.map((s) => [
          s.servico,
          s.quantidade,
          formatCurrency(s.total),
        ]),
        styles: { fontSize: 9, cellPadding: 3 },
        headStyles: { fillColor: [33, 37, 41], textColor: 255, fontStyle: "bold" },
        alternateRowStyles: { fillColor: [248, 249, 250] },
        columnStyles: { 1: { halign: "center" }, 2: { halign: "right" } },
        margin: { left: 14, right: 14 },
      });

      y = doc.lastAutoTable.finalY + 10;
    }

    // ── Produtos em baixo estoque ──────────────────────────────────────────
    if (dadosProdutosBaixa && dadosProdutosBaixa.length > 0) {
      if (y > 230) { doc.addPage(); y = 15; }

      doc.setTextColor(33, 37, 41);
      doc.setFontSize(11);
      doc.setFont("helvetica", "bold");
      doc.text("Produtos em Baixo Estoque", 14, y);
      y += 2;

      doc.autoTable({
        startY: y,
        head: [["Produto", "Categoria", "Estoque Atual"]],
        body: dadosProdutosBaixa.map((p) => [
          p.nome,
          p.categoria,
          p.quantidadeEstoque,
        ]),
        styles: { fontSize: 9, cellPadding: 3 },
        headStyles: { fillColor: [220, 53, 69], textColor: 255, fontStyle: "bold" },
        alternateRowStyles: { fillColor: [255, 245, 245] },
        columnStyles: { 2: { halign: "center" } },
        margin: { left: 14, right: 14 },
      });

      y = doc.lastAutoTable.finalY + 10;
    }

    // ── Histórico de atendimentos ──────────────────────────────────────────
    if (dadosAtendimentos && dadosAtendimentos.length > 0) {
      if (y > 200) { doc.addPage(); y = 15; }

      doc.setTextColor(33, 37, 41);
      doc.setFontSize(11);
      doc.setFont("helvetica", "bold");
      doc.text("Historico de Atendimentos", 14, y);
      y += 2;

      doc.autoTable({
        startY: y,
        head: [["Data/Hora", "Cliente", "Servico", "Valor (R$)", "Status"]],
        body: dadosAtendimentos.map((a) => [
          formatDateTime(a.dataHora),
          a.clienteNome,
          a.servico,
          formatCurrency(a.valor),
          a.status,
        ]),
        styles: { fontSize: 8, cellPadding: 2 },
        headStyles: { fillColor: [13, 110, 253], textColor: 255, fontStyle: "bold" },
        alternateRowStyles: { fillColor: [248, 249, 250] },
        columnStyles: {
          0: { cellWidth: 35 },
          3: { halign: "right", cellWidth: 28 },
          4: { halign: "center", cellWidth: 22 },
        },
        margin: { left: 14, right: 14 },
      });
    }

    // ── Rodapé em todas as páginas ─────────────────────────────────────────
    const totalPages = doc.internal.getNumberOfPages();
    for (let i = 1; i <= totalPages; i++) {
      doc.setPage(i);
      doc.setDrawColor(200, 200, 200);
      doc.setLineWidth(0.3);
      doc.line(14, 286, pageW - 14, 286);
      doc.setFontSize(8);
      doc.setTextColor(150, 150, 150);
      doc.setFont("helvetica", "normal");
      doc.text(
        "BarberStock (c) " + new Date().getFullYear() + " - Pagina " + i + " de " + totalPages,
        pageW / 2,
        291,
        { align: "center" },
      );
    }

    // ── Download automático ────────────────────────────────────────────────
    doc.save("relatorio-barberstock-" + dataInicio + "-" + dataFim + ".pdf");

  } catch (err) {
    console.error("Erro ao gerar PDF:", err);
    alert("Erro ao gerar PDF: " + err.message);
  } finally {
    btn.disabled = false;
    btn.innerHTML = '<i class="bi bi-file-earmark-pdf"></i> Exportar PDF';
  }
}

// Inicializar ao carregar a página
inicializar();
