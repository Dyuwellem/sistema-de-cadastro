const express = require("express");
const router = express.Router();
const db = require("../db");

// GET - Listar todos funcionários
router.get("/", async (req, res) => {
  try {
    const [rows] = await db.query(
      "SELECT * FROM funcionarios ORDER BY id DESC",
    );
    res.json(rows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// GET - Buscar funcionário por ID
router.get("/:id", async (req, res) => {
  try {
    const [rows] = await db.query("SELECT * FROM funcionarios WHERE id = ?", [
      req.params.id,
    ]);
    if (rows.length === 0) {
      return res.status(404).json({ error: "Funcionário não encontrado" });
    }
    res.json(rows[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// POST - Cadastrar novo funcionário
router.post("/", async (req, res) => {
  const { nome, email, cargo, salario } = req.body;

  if (!nome || !email || !cargo || !salario) {
    return res.status(400).json({ error: "Todos os campos são obrigatórios" });
  }

  try {
    const [result] = await db.query(
      "INSERT INTO funcionarios (nome, email, cargo, salario) VALUES (?, ?, ?, ?)",
      [nome, email, cargo, salario],
    );

    const [newFuncionario] = await db.query(
      "SELECT * FROM funcionarios WHERE id = ?",
      [result.insertId],
    );
    res.status(201).json(newFuncionario[0]);
  } catch (error) {
    if (error.code === "ER_DUP_ENTRY") {
      res.status(400).json({ error: "Email já cadastrado" });
    } else {
      res.status(500).json({ error: error.message });
    }
  }
});

// PUT - Atualizar funcionário
router.put("/:id", async (req, res) => {
  const { nome, email, cargo, salario } = req.body;
  const { id } = req.params;

  try {
    const [result] = await db.query(
      "UPDATE funcionarios SET nome = ?, email = ?, cargo = ?, salario = ? WHERE id = ?",
      [nome, email, cargo, salario, id],
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: "Funcionário não encontrado" });
    }

    const [updated] = await db.query(
      "SELECT * FROM funcionarios WHERE id = ?",
      [id],
    );
    res.json(updated[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// DELETE - Remover funcionário
router.delete("/:id", async (req, res) => {
  try {
    const [result] = await db.query("DELETE FROM funcionarios WHERE id = ?", [
      req.params.id,
    ]);

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: "Funcionário não encontrado" });
    }

    res.json({ message: "Funcionário removido com sucesso" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
