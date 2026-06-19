const express = require("express");
const cors = require("cors");
const funcionariosRoutes = require("./routes/funcionarios");

const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());
app.use(express.static("../Front-end"));

app.use("/api/funcionarios", funcionariosRoutes);

app.get("/", (req, res) => {
  res.sendFile(__dirname + "/../Front-end/index.html");
});

app.listen(3000, () => {
  console.log(`Servidor rodando em http://localhost:${3000}`);
});
