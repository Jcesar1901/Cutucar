import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Sidebar from "./components/Sidebar.jsx";
import Clientes from "./pages/Clientes.jsx";
import ClientesSimples from "./pages/ClientesSimples.jsx";
import Carros from "./pages/Carros.jsx";
import TicketsAtivos from "./pages/TicketsAtivos.jsx";
import TodosTickets from "./pages/TodosTickets.jsx";
import Vagas from "./pages/Vagas.jsx";
import Dashboard from "./pages/Dashboard.jsx";
import Debug from "./pages/Debug.jsx";

function App() {
  return (
    <Router>
      <div className="min-h-screen">
        <Sidebar />
        <div className="main-content ml-64 md:ml-56 sm:ml-48">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/clientes" element={<Clientes />} />
            <Route path="/clientes-teste" element={<ClientesSimples />} />
            <Route path="/carros" element={<Carros />} />
            <Route path="/tickets-ativos" element={<TicketsAtivos />} />
            <Route path="/todos-tickets" element={<TodosTickets />} />
            <Route path="/vagas" element={<Vagas />} />
            <Route path="/debug" element={<Debug />} />
          </Routes>
        </div>
      </div>
    </Router>
  );
}

export default App;
