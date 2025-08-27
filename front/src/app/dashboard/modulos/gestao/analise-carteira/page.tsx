"use client";

import { useState, useEffect } from "react";
import SubTitle from "../../components/subtitle";
import BarChartComponent from "./components/bar-chart";
import CardsComponentsAnaliseCarteira from "./components/cards";
import LineChartComponent from "./components/line-chart";
import dynamic from "next/dynamic";
import { fetchEmpresas } from "@/src/utils/fetch-listar-empresa";
import { fetchTempoParceria } from "@/src/utils/fetch-tempo-parceria";
import LoadingSpinner from "@/src/app/components/loading-spinner";
import { useSearchParams } from 'next/navigation';
import Modal from "./components/modal";
import AniversariantesParceiros from "./components/aniversariantes-parceiros";
import withAuth from "@/src/app/components/withAuth";
import RegimeModal from "./components/modal-empresas-regime";
import AtividadeModal from "./components/modal-ramo-atividade";
import AniversariantesSocios from "./components/aniversarios-socios";
import { fetchAniversarioSocios } from "@/src/utils/fetc-socio-aniversario";

const PieChartComponent = dynamic(() => import('./components/pie-chart'), {
  ssr: false, // Impede a renderização no servidor
});

interface Cliente {
  situacao: string;
  data_cadastro: string;
  escritorios: { codigo_escritorio: number; nome_escritorio: string }[]; // Array de escritórios
  codigo_empresa: number;
}

interface Empresas {
  aniversarios: {
    aniversariante_cadastro: {
      total: number;
      empresas: [
        {
          codi_emp: number;
          nome: string;
          cnpj: string;
          data_cadastro: string;
          data_inicio_atividades: string;
        }
      ]
    },
    aniversariante_inicio_atividades: {
      total: number;
      empresas: [
        {
          codi_emp: number;
          nome: string;
          cnpj: string;
          data_cadastro: string;
          data_inicio_atividades: string;
        }
      ]
    }
  }
  // Adicione outros campos conforme necessário
}

interface Socios { 
  socio: string,
  empresas: [
    number
  ],
  data_nascimento: string
}

function AnalideClienteAtivos() {
  const [clientes, setClientes] = useState<Cliente[]>([]);
  const [empresas, setEmpresas] = useState<Empresas | null>(null); // Ajuste o tipo conforme necessário
  const [socios, setSocios] = useState<Socios[] | null>(null); // Ajuste o tipo conforme necessário
  const [loading, setLoading] = useState(true);
  const [selectedEscritorio, setSelectedEscritorio] = useState<number | null>(null);

  // Estado para armazenar o período selecionado
  const [startDate, setStartDate] = useState<string | null>(null)
  const [endDate, setEndDate] = useState<string | null>(null);

  const [modalOpen, setModalOpen] = useState(false);
  const [modalSociosOpen, setModalSociosOpen] = useState(false);
  const [modalRegimeOpen, setModalRegimeOpen] = useState(false);
  const [modalAtividadeOpen, setModalAtividadeOpen] = useState(false);


  const searchParams = useSearchParams()
  const activeMenu = searchParams.get('activeMenu') || null

  const fetchTempo = async () => { 
    try {
      const data = await fetchTempoParceria();
      setEmpresas(data); // Supondo que a resposta tenha a estrutura correta
      setLoading(false);
    } catch (error) {
      console.error("Erro ao buscar clientes:", error);
      setLoading(false);
    }
  }


  // Função para buscar os dados da API
  const fetchClientes = async () => {
    try {
      const data = await fetchEmpresas();
      setClientes(data.Empresas); // Supondo que a resposta tenha a estrutura correta
      setLoading(false);
    } catch (error) {
      console.error("Erro ao buscar clientes:", error);
      setLoading(false);
    }
  };

  const fetchSocioAniversario = async () => { 
    console.log('fetchSocioAniversario')
    try {
      const data = await fetchAniversarioSocios();
      setSocios(data); // Supondo que a resposta tenha a estrutura correta
      setLoading(false);
    } catch (error) {
      console.error("Erro ao buscar clientes:", error);
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchClientes();  fetchTempo(); fetchSocioAniversario();
  }, []);

  // Função que será chamada quando o escritório for selecionado
  const handleEscritorioSelect = (escritorioId: number | null) => {
    setSelectedEscritorio(escritorioId);
  };
  console.log('selectedEscritorio', selectedEscritorio)
  // Função para calcular clientes ativos
  const calcularClientesAtivos = () => {
    return clientes
      .filter(
        (cliente) =>
          cliente.situacao === "A" && // Verifica se está ativo
          (selectedEscritorio
            ? Array.isArray(cliente.escritorios) && cliente.escritorios.some(
                (escritorio) => escritorio.codigo_escritorio === selectedEscritorio
              )
            : true) // Verifica se tem escritório selecionado
      )
      .length;
  };

  const calcularClientesInativos = () => {
    return clientes
      .filter(
        (cliente) =>
          cliente.situacao === "I" &&// Verifica se está inativo
          (selectedEscritorio
            ? Array.isArray(cliente.escritorios) && cliente.escritorios.some(
                (escritorio) => escritorio.codigo_escritorio === selectedEscritorio
              )
            : true) // Verifica se tem escritório selecionado
      )
      .length;
  };

// Função para calcular novos clientes dentro do intervalo de datas selecionado
const calcularNovosClientes = () => {
  const hoje = new Date();
  const mesAnterior = new Date(hoje.getFullYear(), hoje.getMonth() - 1, 1);
  const umAnoAtras = new Date(mesAnterior.getFullYear() - 1, mesAnterior.getMonth(), 1);

  const primeiroDia = umAnoAtras.toISOString().split("T")[0];
  const ultimoDia = new Date(mesAnterior.getFullYear(), mesAnterior.getMonth() + 1, 0).toISOString().split("T")[0];

  const inicio = startDate || primeiroDia;
  const fim = endDate || ultimoDia;

  return clientes.filter((cliente) => {
    const dataCadastro = cliente.data_cadastro;
    return dataCadastro >= inicio && dataCadastro <= fim;
  }).length;
};

  // Função para lidar com o período selecionado
  const handlePeriodChange = (start: Date | null, end: Date | null) => {
    const startDateFormatted = start
      ? start.toISOString().split("T")[0]
      : "";
    const endDateFormatted = end
      ? end.toISOString().split("T")[0]
      : "";

    setStartDate(startDateFormatted);
    setEndDate(endDateFormatted);
  };

  // Função para calcular clientes sem movimento/baixados
  const calcularSemMovimento = () => {
    return clientes
      .filter(
        (cliente) =>
          cliente.situacao === "S" && cliente.codigo_empresa < 9000 && // Supondo que "S" seja a situação de sem movimento
          (selectedEscritorio
            ? Array.isArray(cliente.escritorios) && cliente.escritorios.some(
                (escritorio) => escritorio.codigo_escritorio === selectedEscritorio
              )
            : true) // Verifica se tem escritório selecionado
      )
      .length;
  };

  
  const totalSocios = socios?.length

  if (loading) return (
    <div className="flex justify-center items-center py-6">
      <LoadingSpinner />
    </div>
  );

  return (
    <div>
      <SubTitle title="Carteira de Clientes" onEscritorioSelect={handleEscritorioSelect} onPeriodChange={handlePeriodChange} />
      {/* Cards de informações */}
      <div className="w-full h-[112px] flex flex-row p-4 gap-8">
        <CardsComponentsAnaliseCarteira
          title="Clientes Ativos"
          value={selectedEscritorio ? calcularClientesAtivos() : calcularClientesAtivos()} // Calcula o total, mesmo sem escritório selecionado
          src="/assets/icons/Add user 02.svg"
          width={48}
          height={48}
        />
        <CardsComponentsAnaliseCarteira
          title="Novos Clientes"
          value={selectedEscritorio ? calcularNovosClientes() : calcularNovosClientes()} // Calcula o total, mesmo sem escritório selecionado
          src="/assets/icons/Add user 03.svg"
          width={48}
          height={48}
        />
        <CardsComponentsAnaliseCarteira
          title="Clientes Inativos"
          value={selectedEscritorio ? calcularClientesInativos() : calcularClientesInativos()} // Calcula o total, mesmo sem escritório selecionado
          src="/assets/icons/Add user 01.svg"
          width={48}
          height={48}
        />
        <CardsComponentsAnaliseCarteira
          title="Sem movimento / Baixados"
          value={calcularSemMovimento()} // Para sem movimento
          src="/assets/icons/No user 01.svg"
          width={48}
          height={48}
        />
        <CardsComponentsAnaliseCarteira
          title="Aniversário de Parceria"
          value={empresas?.aniversarios?.aniversariante_cadastro?.total || 0} // Para sem movimento
          src="/assets/icons/Clock 01.svg"
          width={48}
          height={48}
          onClick={() => setModalOpen(true)}
        /> 
        <CardsComponentsAnaliseCarteira
          title="Sócio(s) Aniversariante(s)"
          value={totalSocios} // Para sem movimento
          src="/assets/icons/Business user 01.svg"
          width={48}
          height={48}
          onClick={() => setModalSociosOpen(true)}
        />
      </div>

      {/* Gráficos */}
      <div className="flex flex-row gap-2 p-4 justify-between items-center h-[381px]">
        <PieChartComponent selectedEscritorio={selectedEscritorio} clientes={clientes} onClick={() => setModalRegimeOpen(true) } />
        <BarChartComponent selectedEscritorio={selectedEscritorio} clientes={clientes} isSitacao={activeMenu} onClick={() => setModalAtividadeOpen(true) } />
      </div>

      {/* Passando startDate e endDate para o LineChartComponent */}
      <div className="p-4">
        <LineChartComponent isActive={true} selectedDateStart1={startDate} selectedDateEnd1={endDate} clientes={clientes} />
      </div>
      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)}>
        <AniversariantesParceiros clientes={empresas?.aniversarios} />
      </Modal>
      <Modal isOpen={modalSociosOpen} onClose={() => setModalSociosOpen(false)}>
        <AniversariantesSocios clientes={socios} />
      </Modal>
      <Modal isOpen={modalRegimeOpen} onClose={() => setModalRegimeOpen(false)}>
        <RegimeModal empresas={clientes}/>
      </Modal>
      <Modal isOpen={modalAtividadeOpen} onClose={() => setModalAtividadeOpen(false)}>
        <AtividadeModal empresas={clientes}/>
      </Modal>
    </div>
  );
}

export default withAuth(AnalideClienteAtivos);