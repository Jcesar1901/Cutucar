import React, { useState, useEffect } from "react";
import api from "../api";

export default function Dashboard() {
  const [stats, setStats] = useState({
    clientes: 0,
    carros: 0,
    ticketsAtivos: 0,
    ticketsTotais: 0,
    vagasLivres: 0,
    vagasTotais: 0
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      console.log("Buscando dados do dashboard...");
      const statsResponse = await api.get("/dashboard-stats");
      console.log("Resposta recebida:", statsResponse.data);
      const dashboardStats = statsResponse.data;
      
      setStats({
        clientes: dashboardStats.clientes_total || 0,
        carros: dashboardStats.carros_total || 0,
        ticketsAtivos: dashboardStats.tickets_ativos || 0,
        ticketsTotais: dashboardStats.tickets_total || 0,
        vagasLivres: dashboardStats.vagas_livres || 0,
        vagasTotais: dashboardStats.vagas_totais || 0,
      });
    } catch (error) {
      console.error("Erro ao buscar dados do dashboard:", error);
      setStats({
        clientes: 0,
        carros: 0,
        ticketsAtivos: 0,
        ticketsTotais: 0,
        vagasLivres: 0,
        vagasTotais: 0,
      });
    }
  };



  const Card = ({ title, value, icon }) => (
    <div className="dashboard-card-white">
      <div className="card-icon">{icon}</div>
      <div className="card-title-white">{title}</div>
      <div className="card-value-white">{value}</div>
    </div>
  );

  return (
    <div className="dashboard-container-white">
      <div className="dashboard-welcome-header">
        <div className="welcome-section">
          <span className="home-icon">🏠</span>
          <span className="welcome-text">Bem Vindo!</span>
        </div>
      </div>
      
      <div className="dashboard-grid-white">
        <Card 
          title="Carros Cadastrados" 
          value={stats.carros} 
          icon="🚗" 
        />
        <Card 
          title="Clientes Cadastrados" 
          value={stats.clientes} 
          icon="👥" 
        />
        <Card 
          title="Tickets Atuais" 
          value={stats.ticketsAtivos} 
          icon="🎟️" 
        />
        <Card 
          title="Tickets no Histórico Total" 
          value={stats.ticketsTotais} 
          icon="🔄" 
        />
        <Card 
          title="Vagas Livres" 
          value={stats.vagasLivres} 
          icon="🅿️" 
        />
        <Card 
          title="Vagas Totais" 
          value={stats.vagasTotais} 
          icon="🏢" 
        />
      </div>


    </div>
  );
}