let clientes = [];
let editandoCliente = null;

async function carregarClientes() {
  try {
    clientes = await apiRequest("/Clientes");
    renderizarTabela();
  } catch (error) {
    console.error("Erro ao carregar clientes:", error);
    alert("Erro ao carregar clientes");
  }
}

function renderizarTabela() {
  const tbody = document.getElementById("clientesTable");

  if (clientes.length === 0) {
    tbody.innerHTML =
      '<tr><td colspan="5" class="text-center">Nenhum cliente cadastrado</td></tr>';
    return;
  }

  tbody.innerHTML = clientes
    .map(
      (c) => `
        <tr>
            <td>${c.nome}</td>
            <td>${c.telefone}</td>
            <td>${c.email || "-"}</td>
            <td>${formatDate(c.dataCadastro)}</td>
            <td>
                <button class="btn btn-sm btn-outline-primary" onclick="editarCliente(${c.id})">
                    <i class="bi bi-pencil"></i>
                </button>
                <button class="btn btn-sm btn-outline-danger" onclick="excluirCliente(${c.id})">
                    <i class="bi bi-trash"></i>
                </button>
            </td>
        </tr>
    `,
    )
    .join("");
}

function novoCliente() {
  editandoCliente = null;
  document.getElementById("clienteModalLabel").textContent = "Novo Cliente";
  document.getElementById("clienteForm").reset();
  document.getElementById("clienteId").value = "";
}

function editarCliente(id) {
  const cliente = clientes.find((c) => c.id === id);
  if (!cliente) return;

  editandoCliente = cliente;
  document.getElementById("clienteModalLabel").textContent = "Editar Cliente";
  document.getElementById("clienteId").value = cliente.id;
  document.getElementById("nomeCliente").value = cliente.nome;
  document.getElementById("telefone").value = cliente.telefone;
  document.getElementById("email").value = cliente.email || "";

  const modal = new bootstrap.Modal(document.getElementById("clienteModal"));
  modal.show();
}

async function excluirCliente(id) {
  if (!confirm("Deseja realmente excluir este cliente?")) return;

  try {
    await apiRequest(`/Clientes/${id}`, { method: "DELETE" });
    await carregarClientes();
    alert("Cliente excluído com sucesso!");
  } catch (error) {
    console.error("Erro ao excluir cliente:", error);
    alert("Erro ao excluir cliente");
  }
}

document.getElementById("clienteForm").addEventListener("submit", async (e) => {
  e.preventDefault();

  const cliente = {
    nome: document.getElementById("nomeCliente").value,
    telefone: document.getElementById("telefone").value,
    email: document.getElementById("email").value || null,
  };

  try {
    if (editandoCliente) {
      cliente.id = editandoCliente.id;
      cliente.dataCadastro = editandoCliente.dataCadastro;
      await apiRequest(`/Clientes/${cliente.id}`, {
        method: "PUT",
        body: JSON.stringify(cliente),
      });
    } else {
      await apiRequest("/Clientes", {
        method: "POST",
        body: JSON.stringify(cliente),
      });
    }

    bootstrap.Modal.getInstance(document.getElementById("clienteModal")).hide();
    await carregarClientes();
    alert("Cliente salvo com sucesso!");
  } catch (error) {
    console.error("Erro ao salvar cliente:", error);
    alert("Erro ao salvar cliente");
  }
});

// Carregar clientes ao abrir a página
carregarClientes();
