let agendamentos = [];
let clientes = [];
let editandoAgendamento = null;

async function inicializar() {
  await carregarClientes();
  const hoje = new Date().toISOString().split("T")[0];
  document.getElementById("filtroData").value = hoje;
  await carregarAgendamentos();
}

async function carregarClientes() {
  try {
    clientes = await apiRequest("/Clientes");
    const select = document.getElementById("clienteId");
    select.innerHTML =
      '<option value="">Selecione um cliente...</option>' +
      clientes
        .map((c) => `<option value="${c.id}">${c.nome}</option>`)
        .join("");
  } catch (error) {
    console.error("Erro ao carregar clientes:", error);
  }
}

async function carregarAgendamentos() {
  try {
    const data = document.getElementById("filtroData").value;
    if (!data) {
      agendamentos = await apiRequest("/Agendamentos");
    } else {
      agendamentos = await apiRequest(`/Agendamentos/data/${data}`);
    }
    renderizarTabela();
  } catch (error) {
    console.error("Erro ao carregar agendamentos:", error);
    alert("Erro ao carregar agendamentos");
  }
}

function renderizarTabela() {
  const tbody = document.getElementById("agendamentosTable");

  if (agendamentos.length === 0) {
    tbody.innerHTML =
      '<tr><td colspan="6" class="text-center">Nenhum agendamento encontrado</td></tr>';
    return;
  }

  tbody.innerHTML = agendamentos
    .map(
      (a) => `
        <tr>
            <td>${formatDateTime(a.dataHora)}</td>
            <td>${a.nomeCliente || (a.cliente && a.cliente.nome) || "N/A"}</td>
            <td>${a.servico}</td>
            <td>${formatCurrency(a.valor)}</td>
            <td>
                <select class="form-select form-select-sm" onchange="atualizarStatus(${a.id}, this.value)" 
                        style="width: 130px;">
                    <option value="Agendado" ${a.status === "Agendado" ? "selected" : ""}>Agendado</option>
                    <option value="Concluido" ${a.status === "Concluido" ? "selected" : ""}>Concluído</option>
                    <option value="Cancelado" ${a.status === "Cancelado" ? "selected" : ""}>Cancelado</option>
                </select>
            </td>
            <td>
                <button class="btn btn-sm btn-outline-primary" onclick="editarAgendamento(${a.id})">
                    <i class="bi bi-pencil"></i>
                </button>
                <button class="btn btn-sm btn-outline-danger" onclick="excluirAgendamento(${a.id})">
                    <i class="bi bi-trash"></i>
                </button>
            </td>
        </tr>
    `,
    )
    .join("");
}

async function atualizarStatus(id, novoStatus) {
  try {
    await apiRequest(`/Agendamentos/${id}/status`, {
      method: "PATCH",
      body: JSON.stringify(novoStatus),
    });
    await carregarAgendamentos();
  } catch (error) {
    console.error("Erro ao atualizar status:", error);
    alert("Erro ao atualizar status");
  }
}

function novoAgendamento() {
  editandoAgendamento = null;
  document.getElementById("agendamentoModalLabel").textContent =
    "Novo Agendamento";
  document.getElementById("agendamentoForm").reset();
  document.getElementById("agendamentoId").value = "";

  // Definir data/hora atual
  const agora = new Date();
  agora.setMinutes(agora.getMinutes() - agora.getTimezoneOffset());
  document.getElementById("dataHora").value = agora.toISOString().slice(0, 16);
}

function editarAgendamento(id) {
  const agendamento = agendamentos.find((a) => a.id === id);
  if (!agendamento) return;

  editandoAgendamento = agendamento;
  document.getElementById("agendamentoModalLabel").textContent =
    "Editar Agendamento";
  document.getElementById("agendamentoId").value = agendamento.id;
  document.getElementById("clienteId").value = agendamento.clienteId;

  const dataHora = new Date(agendamento.dataHora);
  dataHora.setMinutes(dataHora.getMinutes() - dataHora.getTimezoneOffset());
  document.getElementById("dataHora").value = dataHora
    .toISOString()
    .slice(0, 16);

  document.getElementById("servico").value = agendamento.servico;
  document.getElementById("valor").value = agendamento.valor;
  document.getElementById("observacoes").value = agendamento.observacoes || "";

  const modal = new bootstrap.Modal(
    document.getElementById("agendamentoModal"),
  );
  modal.show();
}

async function excluirAgendamento(id) {
  if (!confirm("Deseja realmente excluir este agendamento?")) return;

  try {
    await apiRequest(`/Agendamentos/${id}`, { method: "DELETE" });
    await carregarAgendamentos();
    alert("Agendamento excluído com sucesso!");
  } catch (error) {
    console.error("Erro ao excluir agendamento:", error);
    alert("Erro ao excluir agendamento");
  }
}

document
  .getElementById("agendamentoForm")
  .addEventListener("submit", async (e) => {
    e.preventDefault();

    const clienteIdVal = parseInt(document.getElementById("clienteId").value);
    const clienteSelecionado = clientes.find((c) => c.id === clienteIdVal);
    const agendamento = {
      clienteId: clienteIdVal || null,
      nomeCliente: clienteSelecionado ? clienteSelecionado.nome : null,
      telefoneCliente: clienteSelecionado ? clienteSelecionado.telefone : null,
      dataHora: new Date(
        document.getElementById("dataHora").value,
      ).toISOString(),
      servico: document.getElementById("servico").value,
      valor: parseFloat(document.getElementById("valor").value),
      observacoes: document.getElementById("observacoes").value || null,
      status: "Agendado",
    };

    try {
      if (editandoAgendamento) {
        agendamento.id = editandoAgendamento.id;
        agendamento.dataCriacao = editandoAgendamento.dataCriacao;
        agendamento.status = editandoAgendamento.status;
        await apiRequest(`/Agendamentos/${agendamento.id}`, {
          method: "PUT",
          body: JSON.stringify(agendamento),
        });
      } else {
        await apiRequest("/Agendamentos", {
          method: "POST",
          body: JSON.stringify(agendamento),
        });
      }

      bootstrap.Modal.getInstance(
        document.getElementById("agendamentoModal"),
      ).hide();
      await carregarAgendamentos();
      alert("Agendamento salvo com sucesso!");
    } catch (error) {
      console.error("Erro ao salvar agendamento:", error);
      alert("Erro ao salvar agendamento");
    }
  });

// Inicializar ao carregar a página
inicializar();
