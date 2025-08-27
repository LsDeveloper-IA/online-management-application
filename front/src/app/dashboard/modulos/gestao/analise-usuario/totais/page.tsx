"use client";

import { useEffect, useState } from "react";
import SubTitle from "../../../components/subtitle";
import LineChartComponent from "../components/line-chart";
import ButtonsComponentsAnaliseUsuario from "../components/button";
import CardsComponentsAnaliseUsuario from "../components/cards";
import { fetchUsuariosAtividas } from "@/src/utils/fetch-users";

export default function AnaliseUsuario() {
  const [horas, setHoras] = useState<any[]>([]); // Alterado para any, já que Atividades não é um tipo específico
  const [loading, setLoading] = useState(true);
  const [selectedEscritorio, setSelectedEscritorio] = useState<number | null>(null);

  // Estado para armazenar o período selecionado
  const [startDate, setStartDate] = useState<Date | null>(null);
  const [endDate, setEndDate] = useState<Date | null>(null);

  // Função para buscar os dados da API
  const fetchAtividades = async () => {
    try {
      // Converte as datas para o formato string 'YYYY-MM-DD' para passar para a API
      const start = startDate ? startDate.toISOString().split('T')[0] : '';
      const end = endDate ? endDate.toISOString().split('T')[0] : '';

      const data = await fetchUsuariosAtividas({ startDate: start, endDate: end });
      if (Array.isArray(data.Atividades)) {
        setHoras(data.Atividades); // Atualiza o estado com as atividades
      } else {
        console.error("Estrutura da resposta da API inválida:", data);
      }
      setLoading(false);
    } catch (error) {
      console.error("Erro ao buscar Atividades:", error);
      setLoading(false);
    }
  };

  // Carrega as atividades assim que o período é alterado
  useEffect(() => {
    fetchAtividades();
  }, [startDate, endDate]); // Recarrega quando startDate ou endDate mudar

  // Função que será chamada quando o escritório for selecionado
  const handleEscritorioSelect = (escritorioId: number | null) => {
    setSelectedEscritorio(escritorioId);
    console.log("Escritório selecionado:", escritorioId);
  };

  // Função para lidar com o período selecionado
  const handlePeriodChange = (start: Date | null, end: Date | null) => {
    setStartDate(start);
    setEndDate(end);
  };

  // Função para calcular o total de horas
  const calcularHorasAtivas = () => {
    if (!horas || horas.length === 0) {
      return 0; // Retorna 0 caso `horas` esteja vazio ou indefinido
    }

    let totalHoras = 0;

    // Filtra as atividades dentro do período selecionado
    horas.forEach((atividade) => {
      const dataLog = new Date(atividade.data_log); // Data do log
      const tfimLog = atividade.tfim_log; // Horário de fim (17:11:11)
      const tiniLog = atividade.tini_log; // Horário de início (17:10:16)

      // Filtra as atividades com data dentro do intervalo
      if (dataLog >= startDate && dataLog <= endDate) {
        const [fimHora, fimMinuto, fimSegundo] = tfimLog.split(":").map(Number);
        const [inicioHora, inicioMinuto, inicioSegundo] = tiniLog.split(":").map(Number);

        // Converte as horas e minutos para segundos e calcula a diferença
        const fimTotalSegundos = fimHora * 3600 + fimMinuto * 60 + fimSegundo;
        const inicioTotalSegundos = inicioHora * 3600 + inicioMinuto * 60 + inicioSegundo;
        const duracaoSegundos = fimTotalSegundos - inicioTotalSegundos;

        totalHoras += duracaoSegundos / 3600; // Converte segundos para horas
      }
    });

    // Formata a total de horas para o formato "0.00 h"
    return new Intl.NumberFormat('pt-BR', { 
      minimumFractionDigits: 2, 
      maximumFractionDigits: 2 
    }).format(totalHoras) + " h";
  };

  // Se estiver carregando, exibe um loading
  if (loading) return <p>Carregando...</p>;

  return (
    <div className="flex flex-col">
      <SubTitle title="Análise de Usuário" onEscritorioSelect={handleEscritorioSelect} onPeriodChange={handlePeriodChange} />

      {/* Cards de informações */}
      <div className="w-full h-[112px] flex flex-row justify-around p-4 gap-8">
        <CardsComponentsAnaliseUsuario title="Total de Atividades Realizadas" value={0} />
        <CardsComponentsAnaliseUsuario title="Importações Totais" value={0} />
        <CardsComponentsAnaliseUsuario title="Total de Atividades por Môdulos" value={0} />
        <CardsComponentsAnaliseUsuario title="Total de Lançamentos Manuais" value={0} />
        <CardsComponentsAnaliseUsuario title="Total de Horas Ativas" value={calcularHorasAtivas()} />
      </div>

      <div className="p-4">
        <LineChartComponent />
      </div>

      <div className="p-[10px] flex flex-col gap-[10px]">
        <div className="p-4 flex flex-row justify-around">
          <ButtonsComponentsAnaliseUsuario label="Lista de Usuários" />
          <ButtonsComponentsAnaliseUsuario label="Atividade por Usuários" />
        </div>
        <div className="p-4 flex flex-row justify-around">
          <ButtonsComponentsAnaliseUsuario label="Atividade por Módulo" />
          <ButtonsComponentsAnaliseUsuario label="Atividade por Cliente" />
        </div>
      </div>
    </div>
  );
}