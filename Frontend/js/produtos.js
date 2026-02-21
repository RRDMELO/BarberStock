let produtos = [];
let editandoProduto = null;

async function carregarProdutos() {
  try {
    produtos = await apiRequest("/Produtos");
    renderizarTabela();
  } catch (error) {
    console.error("Erro ao carregar produtos:", error);
    alert("Erro ao carregar produtos");
  }
}

function renderizarTabela() {
  const tbody = document.getElementById("produtosTable");

  if (produtos.length === 0) {
    tbody.innerHTML =
      '<tr><td colspan="6" class="text-center">Nenhum produto cadastrado</td></tr>';
    return;
  }

  tbody.innerHTML = produtos
    .map(
      (p) => `
        <tr>
            <td>${p.nome}</td>
            <td>${p.categoria}</td>
            <td>
                <span class="badge ${p.quantidadeEstoque <= 10 ? "bg-danger" : "bg-success"}">
                    ${p.quantidadeEstoque}
                </span>
            </td>
            <td>${formatCurrency(p.preco)}</td>
            <td>
                ${
                  p.quantidadeEstoque <= 10
                    ? '<span class="badge bg-danger">Baixo</span>'
                    : '<span class="badge bg-success">OK</span>'
                }
            </td>
            <td>
                <button class="btn btn-sm btn-outline-primary" onclick="editarProduto(${p.id})">
                    <i class="bi bi-pencil"></i>
                </button>
                <button class="btn btn-sm btn-outline-danger" onclick="excluirProduto(${p.id})">
                    <i class="bi bi-trash"></i>
                </button>
            </td>
        </tr>
    `,
    )
    .join("");
}

function novoProduto() {
  editandoProduto = null;
  document.getElementById("produtoModalLabel").textContent = "Novo Produto";
  document.getElementById("produtoForm").reset();
  document.getElementById("produtoId").value = "";
}

function editarProduto(id) {
  const produto = produtos.find((p) => p.id === id);
  if (!produto) return;

  editandoProduto = produto;
  document.getElementById("produtoModalLabel").textContent = "Editar Produto";
  document.getElementById("produtoId").value = produto.id;
  document.getElementById("nome").value = produto.nome;
  document.getElementById("categoria").value = produto.categoria;
  document.getElementById("quantidade").value = produto.quantidadeEstoque;
  document.getElementById("preco").value = produto.preco;

  const modal = new bootstrap.Modal(document.getElementById("produtoModal"));
  modal.show();
}

async function excluirProduto(id) {
  if (!confirm("Deseja realmente excluir este produto?")) return;

  try {
    await apiRequest(`/Produtos/${id}`, { method: "DELETE" });
    await carregarProdutos();
    alert("Produto excluído com sucesso!");
  } catch (error) {
    console.error("Erro ao excluir produto:", error);
    alert("Erro ao excluir produto");
  }
}

document.getElementById("produtoForm").addEventListener("submit", async (e) => {
  e.preventDefault();

  const produto = {
    nome: document.getElementById("nome").value,
    categoria: document.getElementById("categoria").value,
    quantidadeEstoque: parseInt(document.getElementById("quantidade").value),
    preco: parseFloat(document.getElementById("preco").value),
  };

  try {
    if (editandoProduto) {
      produto.id = editandoProduto.id;
      produto.dataCadastro = editandoProduto.dataCadastro;
      await apiRequest(`/Produtos/${produto.id}`, {
        method: "PUT",
        body: JSON.stringify(produto),
      });
    } else {
      await apiRequest("/Produtos", {
        method: "POST",
        body: JSON.stringify(produto),
      });
    }

    bootstrap.Modal.getInstance(document.getElementById("produtoModal")).hide();
    await carregarProdutos();
    alert("Produto salvo com sucesso!");
  } catch (error) {
    console.error("Erro ao salvar produto:", error);
    alert("Erro ao salvar produto");
  }
});

// Carregar produtos ao abrir a página
carregarProdutos();
