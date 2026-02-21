let caixaAtual = null;
let produtos = [];
let itensVenda = [];

async function inicializar() {
  await carregarProdutos();
  await verificarCaixa();
}

async function carregarProdutos() {
  try {
    produtos = await apiRequest("/Produtos");
    const select = document.getElementById("produtoSelect");
    select.innerHTML =
      '<option value="">Selecione um produto...</option>' +
      produtos
        .filter((p) => p.quantidadeEstoque > 0)
        .map(
          (p) =>
            `<option value="${p.id}" data-preco="${p.preco}" data-estoque="${p.quantidadeEstoque}">
              ${p.nome} — R$ ${Number(p.preco).toFixed(2).replace(".", ",")} (Estoque: ${p.quantidadeEstoque})
            </option>`,
        )
        .join("");
  } catch (e) {
    console.error("Erro ao carregar produtos", e);
  }
}

async function verificarCaixa() {
  try {
    caixaAtual = await apiRequest("/Caixa/aberto");
    mostrarCaixaAberto();
    await carregarVendas();
  } catch {
    mostrarCaixaFechado();
  }
}

function mostrarCaixaFechado() {
  document.getElementById("caixaFechado").style.display = "";
  document.getElementById("caixaAberto").style.display = "none";
}

function mostrarCaixaAberto() {
  document.getElementById("caixaFechado").style.display = "none";
  document.getElementById("caixaAberto").style.display = "";
  document.getElementById("dataAbertura").textContent = formatDateTime(
    caixaAtual.dataAbertura,
  );
  document.getElementById("saldoInicial").textContent = formatCurrency(
    caixaAtual.saldoInicial,
  );
}

async function carregarVendas() {
  if (!caixaAtual) return;
  try {
    const vendas = await apiRequest(`/Caixa/${caixaAtual.id}/vendas`);
    atualizarResumo(vendas);
    renderizarVendas(vendas);
  } catch (e) {
    console.error("Erro ao carregar vendas", e);
  }
}

function atualizarResumo(vendas) {
  const total = vendas.reduce((s, v) => s + v.total, 0);
  const saldoAtual = (caixaAtual.saldoInicial || 0) + total;
  const ticket = vendas.length > 0 ? total / vendas.length : 0;

  document.getElementById("totalVendasHoje").textContent =
    formatCurrency(total);
  document.getElementById("qtdVendas").textContent = vendas.length;
  document.getElementById("saldoAtual").textContent =
    formatCurrency(saldoAtual);
  document.getElementById("ticketMedio").textContent = formatCurrency(ticket);
}

function renderizarVendas(vendas) {
  const tbody = document.getElementById("vendasTable");
  if (!vendas.length) {
    tbody.innerHTML =
      '<tr><td colspan="6" class="text-center text-muted p-4">Nenhuma venda registrada</td></tr>';
    return;
  }
  tbody.innerHTML = vendas
    .map(
      (v, i) => `
      <tr>
        <td>${v.id}</td>
        <td>${formatDateTime(v.dataVenda)}</td>
        <td>${v.nomeCliente || "<em class='text-muted'>Consumidor</em>"}</td>
        <td>${v.itens ? v.itens.map((it) => `${it.nomeProduto} x${it.quantidade}`).join(", ") : "-"}</td>
        <td><span class="badge bg-secondary">${v.formaPagamento}</span></td>
        <td class="fw-bold text-success">${formatCurrency(v.total)}</td>
      </tr>`,
    )
    .join("");
}

// ---- Modal Abrir Caixa ----
function mostrarModalAbrirCaixa() {
  new bootstrap.Modal(document.getElementById("abrirCaixaModal")).show();
}

document
  .getElementById("abrirCaixaForm")
  .addEventListener("submit", async (e) => {
    e.preventDefault();
    try {
      await apiRequest("/Caixa/abrir", {
        method: "POST",
        body: JSON.stringify({
          saldoInicial: parseFloat(
            document.getElementById("saldoInicialInput").value,
          ),
          observacoes: document.getElementById("obsAbrirCaixa").value || null,
        }),
      });
      bootstrap.Modal.getInstance(
        document.getElementById("abrirCaixaModal"),
      ).hide();
      await verificarCaixa();
    } catch (e) {
      alert("Erro ao abrir caixa: " + (e.message || e));
    }
  });

// ---- Modal Nova Venda ----
function mostrarModalVenda() {
  itensVenda = [];
  document.getElementById("nomeClienteVenda").value = "";
  document.getElementById("obsVenda").value = "";
  document.getElementById("qtdProduto").value = 1;
  document.getElementById("produtoSelect").value = "";
  renderizarItens();
  new bootstrap.Modal(document.getElementById("vendaModal")).show();
}

function adicionarItem() {
  const select = document.getElementById("produtoSelect");
  const opt = select.options[select.selectedIndex];
  if (!opt || !opt.value) return alert("Selecione um produto");

  const qtd = parseInt(document.getElementById("qtdProduto").value);
  const estoque = parseInt(opt.dataset.estoque);
  if (qtd < 1) return alert("Quantidade inválida");
  if (qtd > estoque)
    return alert(`Estoque insuficiente. Disponível: ${estoque}`);

  const produtoId = parseInt(opt.value);
  const existente = itensVenda.find((i) => i.produtoId === produtoId);
  if (existente) {
    existente.quantidade += qtd;
    existente.subtotal = existente.quantidade * existente.precoUnitario;
  } else {
    const preco = parseFloat(opt.dataset.preco);
    itensVenda.push({
      produtoId,
      nomeProduto: opt.text.split(" —")[0].trim(),
      quantidade: qtd,
      precoUnitario: preco,
      subtotal: preco * qtd,
    });
  }
  renderizarItens();
}

function removerItem(idx) {
  itensVenda.splice(idx, 1);
  renderizarItens();
}

function renderizarItens() {
  const tbody = document.getElementById("itensVendaTable");
  if (!itensVenda.length) {
    tbody.innerHTML =
      '<tr id="itensVazios"><td colspan="5" class="text-center text-muted">Nenhum item adicionado</td></tr>';
    document.getElementById("totalVenda").textContent = "R$ 0,00";
    return;
  }
  tbody.innerHTML = itensVenda
    .map(
      (it, i) => `
      <tr>
        <td>${it.nomeProduto}</td>
        <td>${it.quantidade}</td>
        <td>${formatCurrency(it.precoUnitario)}</td>
        <td>${formatCurrency(it.subtotal)}</td>
        <td><button class="btn btn-sm btn-outline-danger" onclick="removerItem(${i})"><i class="bi bi-trash"></i></button></td>
      </tr>`,
    )
    .join("");
  const total = itensVenda.reduce((s, i) => s + i.subtotal, 0);
  document.getElementById("totalVenda").textContent = formatCurrency(total);
}

async function finalizarVenda() {
  if (!itensVenda.length) return alert("Adicione pelo menos um produto");
  try {
    await apiRequest(`/Caixa/${caixaAtual.id}/venda`, {
      method: "POST",
      body: JSON.stringify({
        nomeCliente: document.getElementById("nomeClienteVenda").value || null,
        clienteId: null,
        formaPagamento: document.getElementById("formaPagamento").value,
        observacoes: document.getElementById("obsVenda").value || null,
        itens: itensVenda.map((i) => ({
          produtoId: i.produtoId,
          quantidade: i.quantidade,
        })),
      }),
    });
    bootstrap.Modal.getInstance(document.getElementById("vendaModal")).hide();
    await carregarProdutos();
    await carregarVendas();
    alert("Venda registrada com sucesso!");
  } catch (e) {
    alert("Erro ao registrar venda: " + (e.message || e));
  }
}

// ---- Modal Fechar Caixa ----
async function mostrarModalFecharCaixa() {
  const vendas = await apiRequest(`/Caixa/${caixaAtual.id}/vendas`);
  const total = vendas.reduce((s, v) => s + v.total, 0);
  const saldoFinal = (caixaAtual.saldoInicial || 0) + total;

  document.getElementById("resumoFechamento").innerHTML = `
    <div class="table-responsive">
      <table class="table table-bordered">
        <tr><th>Saldo Inicial</th><td class="text-end">${formatCurrency(caixaAtual.saldoInicial)}</td></tr>
        <tr><th>Total em Vendas (${vendas.length})</th><td class="text-end text-success fw-bold">${formatCurrency(total)}</td></tr>
        <tr class="table-dark"><th>Saldo Final</th><td class="text-end fw-bold">${formatCurrency(saldoFinal)}</td></tr>
      </table>
    </div>`;
  new bootstrap.Modal(document.getElementById("fecharCaixaModal")).show();
}

async function confirmarFecharCaixa() {
  try {
    await apiRequest(`/Caixa/${caixaAtual.id}/fechar`, {
      method: "POST",
      body: JSON.stringify({
        observacoes: document.getElementById("obsFecharCaixa").value || null,
      }),
    });
    bootstrap.Modal.getInstance(
      document.getElementById("fecharCaixaModal"),
    ).hide();
    caixaAtual = null;
    mostrarCaixaFechado();
    alert("Caixa fechado com sucesso!");
  } catch (e) {
    alert("Erro ao fechar caixa: " + (e.message || e));
  }
}

function formatCurrency(v) {
  return (
    "R$ " +
    Number(v || 0)
      .toFixed(2)
      .replace(".", ",")
      .replace(/\B(?=(\d{3})+(?!\d))/g, ".")
  );
}

function formatDateTime(d) {
  if (!d) return "-";
  return new Date(d).toLocaleString("pt-BR");
}

inicializar();
