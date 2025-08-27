"use client";

import { useEffect, useState } from "react";
import SubTitle from "../../components/subtitle";
import { mainToEmpresas } from "@/src/utils/fetch-analise-cliente";
import ModalSocios from "./components/modalSocios";
import SocioOrganograma from "./components/socioOrganograma";
import LoadingSpinner from "@/src/app/components/loading-spinner";
import { useSearchParams } from 'next/navigation';
import TabelaDadosClientes from "./components/tabela";

interface Empresa {
  codigo_empresa: number;
  nome_empresa: string;
  cnpj: string;
  data_cadastro: string;
  data_inicio_atv: string;
  responsavel: string;
  situacao: string;
}

export default function AnalideClienteAtivos() {
  const [clientes, setClientes] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1); 
  const [selectedEscritorio, setSelectedEscritorio] = useState<number | null>(null);
  const [startDate, setStartDate] = useState<string | null>(null);
  const [endDate, setEndDate] = useState<string | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedSocio, setSelectedSocio] = useState<string | null>(null);
  const [codigoEmpresaSelecionada, setCodigoEmpresaSelecionada] = useState<number | null>(null);

  const [searchTerm, setSearchTerm] = useState<string>(''); // Estado para armazenar o termo de pesquisa

  const [sortConfig, setSortConfig] = useState<{ key: string, direction: 'asc' | 'desc' }>({
    key: 'nome_empresa', // A chave padrão para ordenação é "nome_empresa"
    direction: 'asc',
  });

  const searchParams = useSearchParams();
  const activeMenu = searchParams.get('activeMenu') || null;

  const handleEscritorioSelect = (escritorioId: number | null) => {
    setSelectedEscritorio(escritorioId);
  };

  const handlePeriodChange = (start: Date | null, end: Date | null) => {
    const startDateFormatted = start ? start.toISOString().split("T")[0] : "";
    const endDateFormatted = end ? end.toISOString().split("T")[0] : "";

    setStartDate(startDateFormatted);
    setEndDate(endDateFormatted);
  };

  const fetchClientes = async () => {
    try {
      const data = await mainToEmpresas({ startDate, endDate });
      setClientes(data); // Supondo que a resposta tenha a estrutura correta
      setLoading(false);
    } catch (error) {
      console.error("Erro ao buscar clientes:", error);
      setLoading(false);
    }
  };

  useEffect(() => {
    if (startDate && endDate) {
      fetchClientes();
    }
  }, [startDate, endDate]);

  const formatCpfCnpj = (value: string | null | undefined) => {
    if (!value) return "";
    const onlyDigits = value.replace(/\D/g, "");

    if (onlyDigits.length === 11) {
      return onlyDigits.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, "$1.$2.$3-$4");
    } else if (onlyDigits.length === 14) {
      return onlyDigits.replace(/(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})/, "$1.$2.$3/$4-$5");
    }

    return value;
  };

  const formatDateBr = (dateString: string) => {
    if (!dateString) return "";

    const date = new Date(dateString);
    if (isNaN(date.getTime())) return dateString;

    const dia = String(date.getDate()).padStart(2, "0");
    const mes = String(date.getMonth() + 1).padStart(2, "0");
    const ano = date.getFullYear();

    return `${dia}/${mes}/${ano}`;
  };

  const handleSort = (key: string) => {
    let direction: 'asc' | 'desc' = 'asc';
    if (sortConfig.key === key && sortConfig.direction === 'asc') {
      direction = 'desc';
    }
    setSortConfig({ key, direction });
  };

  const sortedClientes = [...clientes]
    .filter((item: Empresa) => item.situacao === "A")
    .filter((item: Empresa) =>
      item.nome_empresa.toLowerCase().includes(searchTerm.toLowerCase()) // Filtra pelo nome da empresa com base no termo de pesquisa
    )
    .sort((a, b) => {
      const aValue = a[sortConfig.key as keyof Empresa];
      const bValue = b[sortConfig.key as keyof Empresa];

      // Para garantir que a comparação seja feita corretamente
      if (typeof aValue === 'string' && typeof bValue === 'string') {
        // Comparação alfabética para strings
        return sortConfig.direction === 'asc'
          ? aValue.localeCompare(bValue)
          : bValue.localeCompare(aValue);
      }

      // Para valores não string (números, datas, etc.)
      if (aValue < bValue) {
        return sortConfig.direction === 'asc' ? -1 : 1;
      }
      if (aValue > bValue) {
        return sortConfig.direction === 'asc' ? 1 : -1;
      }
      return 0;
    });
  
  const itemsPerPage = 5; // Número de itens por página
  const paginatedClientes = clientes
    .filter((item: Empresa) => item.situacao === "A")
    .filter((item: Empresa) =>
      item.nome_empresa.toLowerCase().includes(searchTerm.toLowerCase()) // Filtra pelo nome da empresa com base no termo de pesquisa
    )
    .sort((a, b) => {
      const aValue = a[sortConfig.key as keyof Empresa];
      const bValue = b[sortConfig.key as keyof Empresa];

      // Para garantir que a comparação seja feita corretamente
      if (typeof aValue === 'string' && typeof bValue === 'string') {
        // Comparação alfabética para strings
        return sortConfig.direction === 'asc'
          ? aValue.localeCompare(bValue)
          : bValue.localeCompare(aValue);
      }

      // Para valores não string (números, datas, etc.)
      if (aValue < bValue) {
        return sortConfig.direction === 'asc' ? -1 : 1;
      }
      if (aValue > bValue) {
        return sortConfig.direction === 'asc' ? 1 : -1;
      }
      return 0;
    })
    .slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  ); // Pega os 5 clientes da página atual
  console.log(paginatedClientes);
  const handlePageChange = (page: number) => {
    if (page > 0 && page <= Math.ceil(clientes.length / itemsPerPage)) {
      setCurrentPage(page);
    }
  };
  return (
    <div className="overflow-y-auto h-full">
      <SubTitle title="Clientes" onEscritorioSelect={handleEscritorioSelect} onPeriodChange={handlePeriodChange} />

      {loading ? (
        <div className="flex flex-col justify-center items-center pt-4">
          <span className="h-full w-full text-center p-4 ">Selecione um período para carregar as informações!</span>
          <div className="flex justify-center items-center py-6">
            <LoadingSpinner className="bg-grafite" />
          </div>
        </div>
      ) : (
        <>
          <div className="w-full p-4 flex flex-col ">
              {/* Barra de pesquisa */}
            <div className="p-2 w-full flex justify-end items-center">
              <input
                type="text"
                placeholder="Buscar por nome da empresa"
                className="p-2 mb-4 border border-gray-300 rounded w-60"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)} // Atualiza o termo de pesquisa
              />
            </div>
              <div className="bg-white flex-1 px-2 justify-center items-center">
              <div className="overflow-x-auto max-h-[calc(100vh-250px)] overflow-y-auto">
                <table className="min-w-full">
                  <thead>
                    <tr className="bg-white text-grafite font-cairo text-base font-semibold cursor-pointer">
                      <th className="px-2 py-[5px] text-left" onClick={() => handleSort('nome_empresa')}>Razão Social</th>
                      <th className="p-[10px]" onClick={() => handleSort('cnpj')}>CPF/CNPJ</th>
                      <th className="p-[10px]" onClick={() => handleSort('data_cadastro')}>Data Cadastro</th>
                      <th className="p-[10px]" onClick={() => handleSort('data_inicio_atv')}>Data Criação</th>
                      <th className="p-[10px]" onClick={() => handleSort('responsavel')}>Sócio</th>
                    </tr>
                  </thead>
                  <tbody>
                    {paginatedClientes.map((cliente: Empresa) => {
                      const codigo = cliente.codigo_empresa;
                      return (
                        <>
                          <tr key={cliente.codigo_empresa} className="border-solid border-black border-[0.3px] box-border">
                            <td className="w-[400px] max-h-4 p-[10px] text-base relative overflow-hidden text-ellipsis whitespace-nowrap border-r-[0.3px] border-solid border-black">
                              {cliente.nome_empresa}
                            </td>
                            <td className="p-[10px] text-center text-base relative border-r-[0.3px] border-solid border-black">
                              {formatCpfCnpj(cliente.cnpj)}
                            </td>
                            <td className="p-[10px] text-center text-base relative border-r-[0.3px] border-solid border-black">
                              {formatDateBr(cliente.data_cadastro)}
                            </td>
                            <td className="p-[10px] text-center text-base relative border-r-[0.3px] border-solid border-black">
                              {formatDateBr(cliente.data_inicio_atv)}
                            </td>
                            <td
                              className="max-w-[284px] max-h-4 p-[10px] text-center text-base relative overflow-hidden text-ellipsis whitespace-nowrap cursor-pointer hover:underline"
                              onClick={() => {
                                if (cliente.responsavel?.trim()) {
                                  setSelectedSocio(cliente.responsavel);
                                  setCodigoEmpresaSelecionada(cliente.codigo_empresa);
                                  setModalOpen(true);
                                }
                              }}
                            >
                              {cliente.responsavel}
                            </td>
                          </tr>
                          <tr>
                            <td colSpan={5} className="w-full p-[10px] overflow-x-auto">
                              <div className="w-full">
                                <TabelaDadosClientes
 
                                  clientes={paginatedClientes}
                                  loading={loading}
                                  startDate={startDate}
                                  endDate={endDate}
                                  codigo={codigo}
                                  activeMenu={activeMenu}
                                  />
                              </div>
                            </td>
                          </tr>
                        </>
                      );
                    })}
                  </tbody>
                  </table>
                  {/* Paginação */}
                  <div className="flex justify-center mt-4">
                    <button
                      onClick={() => handlePageChange(currentPage - 1)}
                      disabled={currentPage === 1}
                      className="px-4 py-2 bg-gray-300 text-gray-600 rounded-md"
                    >
                      Anterior
                    </button>
                    <span className="mx-2 text-lg">{`Página ${currentPage}`}</span>
                    <button
                      onClick={() => handlePageChange(currentPage + 1)}
                      disabled={currentPage === Math.ceil(clientes.length / itemsPerPage)}
                      className="px-4 py-2 bg-gray-300 text-gray-600 rounded-md"
                    >
                      Próxima
                    </button>
                  </div>
              </div>
            </div>
          </div>
        </>
      )}
      <ModalSocios isOpen={modalOpen} onClose={() => setModalOpen(false)}>
        <SocioOrganograma codiEmp={codigoEmpresaSelecionada} />
      </ModalSocios>
    </div>
  );
}