const API_URL = "http://localhost:3000/api/funcionarios";

let currentEditId = null;
let currentDeleteId = null;

document.addEventListener("DOMContentLoaded", () => {
  loadFuncionarios();

  document
    .getElementById("funcionarioForm")
    .addEventListener("submit", handleSubmit);
  document.getElementById("btnCancelar").addEventListener("click", cancelEdit);
  document
    .getElementById("searchInput")
    .addEventListener("input", searchFuncionarios);

  document
    .getElementById("confirmDelete")
    .addEventListener("click", confirmDelete);
  document.getElementById("cancelDelete").addEventListener("click", closeModal);
});

async function loadFuncionarios() {
  try {
    const response = await fetch(API_URL);
    const funcionarios = await response.json();
    displayFuncionarios(funcionarios);
  } catch (error) {
    console.error("Erro ao carregar funcionários:", error);
    showError("Erro ao carregar funcionários");
  }
}

function displayFuncionarios(funcionarios) {
  const container = document.getElementById("funcionariosList");

  if (funcionarios.length === 0) {
    container.innerHTML =
      '<div class="empty-message">Nenhum funcionário cadastrado</div>';
    return;
  }

  container.innerHTML = funcionarios
    .map(
      (func) => `
        <div class="funcionario-card" data-id="${func.id}">
            <div class="funcionario-info">
                <h3>${escapeHtml(func.nome)}</h3>
                <p><strong>Email:</strong> ${escapeHtml(func.email)}</p>
                <p><strong>Cargo:</strong> ${escapeHtml(func.cargo)}</p>
                <p><strong>Salário:</strong> R$ ${formatMoney(func.salario)}</p>
            </div>
            <div class="funcionario-actions">
                <button class="btn-edit" onclick="editFuncionario(${func.id})">✏️ Editar</button>
                <button class="btn-delete" onclick="deleteFuncionario(${func.id})">🗑️ Excluir</button>
            </div>
        </div>
    `,
    )
    .join("");
}

async function searchFuncionarios() {
  const searchTerm = document.getElementById("searchInput").value.toLowerCase();

  try {
    const response = await fetch(API_URL);
    const funcionarios = await response.json();

    const filtered = funcionarios.filter(
      (func) =>
        func.nome.toLowerCase().includes(searchTerm) ||
        func.email.toLowerCase().includes(searchTerm) ||
        func.cargo.toLowerCase().includes(searchTerm),
    );

    displayFuncionarios(filtered);
  } catch (error) {
    console.error("Erro ao buscar funcionários:", error);
  }
}

async function handleSubmit(e) {
  e.preventDefault();

  const nome = document.getElementById("nome").value;
  const email = document.getElementById("email").value;
  const cargo = document.getElementById("cargo").value;
  const salario = parseFloat(document.getElementById("salario").value);

  const funcionario = { nome, email, cargo, salario };

  try {
    let response;

    if (currentEditId) {
      response = await fetch(`${API_URL}/${currentEditId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(funcionario),
      });

      if (response.ok) {
        showSuccess("Funcionário atualizado com sucesso!");
        cancelEdit();
      }
    } else {
      response = await fetch(API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(funcionario),
      });

      if (response.ok) {
        showSuccess("Funcionário cadastrado com sucesso!");
        document.getElementById("funcionarioForm").reset();
      }
    }

    if (response.ok) {
      await loadFuncionarios();
    } else {
      const error = await response.json();
      showError(error.error || "Erro ao salvar funcionário");
    }
  } catch (error) {
    console.error("Erro ao salvar:", error);
    showError("Erro ao conectar com o servidor");
  }
}

async function editFuncionario(id) {
  try {
    const response = await fetch(`${API_URL}/${id}`);
    const funcionario = await response.json();

    document.getElementById("nome").value = funcionario.nome;
    document.getElementById("email").value = funcionario.email;
    document.getElementById("cargo").value = funcionario.cargo;
    document.getElementById("salario").value = funcionario.salario;

    currentEditId = id;

    document.querySelector(".btn-submit").textContent = "Atualizar";
    document.getElementById("btnCancelar").style.display = "block";

    window.scrollTo({ top: 0, behavior: "smooth" });
  } catch (error) {
    console.error("Erro ao carregar funcionário:", error);
    showError("Erro ao carregar dados do funcionário");
  }
}

function cancelEdit() {
  currentEditId = null;
  document.getElementById("funcionarioForm").reset();
  document.querySelector(".btn-submit").textContent = "Cadastrar";
}

function deleteFuncionario(id) {
  currentDeleteId = id;
  const modal = document.getElementById("confirmModal");
  modal.style.display = "block";
}

async function confirmDelete() {
  if (!currentDeleteId) return;

  try {
    const response = await fetch(`${API_URL}/${currentDeleteId}`, {
      method: "DELETE",
    });

    if (response.ok) {
      showSuccess("Funcionário excluído com sucesso!");
      await loadFuncionarios();
      closeModal();
    } else {
      const error = await response.json();
      showError(error.error || "Erro ao excluir funcionário");
    }
  } catch (error) {
    console.error("Erro ao excluir:", error);
    showError("Erro ao conectar com o servidor");
  }
}

function closeModal() {
  const modal = document.getElementById("confirmModal");
  modal.style.display = "none";
  currentDeleteId = null;
}

function formatMoney(value) {
  return value.toLocaleString("pt-BR", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

function escapeHtml(text) {
  const div = document.createElement("div");
  div.textContent = text;
  return div.innerHTML;
}

function showSuccess(message) {
  alert(message);
}

function showError(message) {
  alert("Erro: " + message);
}

window.onclick = function (event) {
  const modal = document.getElementById("confirmModal");
  if (event.target === modal) {
    closeModal();
  }
};
