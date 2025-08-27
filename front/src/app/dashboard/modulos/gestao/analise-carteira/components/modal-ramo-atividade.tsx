import { useState } from "react";

// Função para aplicar a máscara de CPF ou CNPJ
const formatCNPJorCPF = (cnpj: string) => {
  if (!cnpj) return ""; // Retorna string vazia se for null ou undefined
  const onlyDigits = cnpj.replace(/\D/g, ""); // Remove todos os caracteres não numéricos
  if (onlyDigits.length === 11) {
    // Máscara de CPF
    return onlyDigits.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, "$1.$2.$3-$4");
  } else if (onlyDigits.length === 14) {
    // Máscara de CNPJ
    return onlyDigits.replace(
      /(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})/,
      "$1.$2.$3/$4-$5"
    );
  }
  return cnpj; // Retorna o valor original se não for 11 ou 14 caracteres
};

interface Clientes {
  nome_empresa: string;
  situacao: string;
  cnpj: string;
  regime_tributario: string;
  ramo_atividade: string;
  codigo_empresa: number;
}

export default function AtividadeModal({ empresas }: { empresas: Clientes[] | null }) {
  // Estado para armazenar o regime filtrado
  const [ramoSelecionado, setRamoSelecionado] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [searchCNPJ, setSearchCNPJ] = useState<string>("");

  // Estado para controle da ordenação
  const [sortConfig, setSortConfig] = useState<{ key: string; direction: "asc" | "desc" }>({
    key: "nome_empresa", // Ordena inicialmente pela coluna "nome_empresa"
    direction: "asc",    // E começa com a ordem ascendente
  });

  // Função para filtrar as empresas com base no regime tributário e nas pesquisas
  const filtrarEmpresas = () => {
    let filteredEmpresas = empresas.filter(
        (empresa) => empresa.situacao === "A"
      );
    if (ramoSelecionado) {
      filteredEmpresas = filteredEmpresas?.filter(
        (empresa) => empresa.ramo_atividade === ramoSelecionado
      );
    }

    // Filtra pelo nome da empresa baseado na pesquisa
    if (searchQuery) {
      filteredEmpresas = filteredEmpresas?.filter((empresa) =>
        empresa.nome_empresa.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    // Filtra pelo CNPJ baseado na pesquisa
    if (searchCNPJ) {
      filteredEmpresas = filteredEmpresas?.filter((empresa) =>
        empresa.cnpj.replace(/\D/g, "").includes(searchCNPJ.replace(/\D/g, ""))
      );
    }

    return filteredEmpresas; // Retorna as empresas filtradas
  };

  // Função para ordenar as empresas
  const sortEmpresas = (empresas: Clientes[]) => {
    return empresas.sort((a, b) => {
      if (a[sortConfig.key] < b[sortConfig.key]) {
        return sortConfig.direction === "asc" ? -1 : 1;
      }
      if (a[sortConfig.key] > b[sortConfig.key]) {
        return sortConfig.direction === "asc" ? 1 : -1;
      }
      return 0;
    });
  };

  // Função para alterar a direção da ordenação
  const requestSort = (key: string) => {
    let direction: "asc" | "desc" = "asc"; // Default para 'asc'
    if (sortConfig.key === key && sortConfig.direction === "asc") {
      direction = "desc"; // Alterna para 'desc' se já for 'asc'
    }
    setSortConfig({ key, direction }); // Atualiza a configuração da ordenação
  };

  // Função para renderizar as setas de ordenação
  const renderSortArrow = (key: string) => {
    if (sortConfig.key === key) {
      return sortConfig.direction === "asc" ? "↑" : "↓"; // Setas de ascendente e descendente
    }
    return "";
  };

  return (
    <div className="h-[1000px] flex flex-col">
      <div className="flex flex-row justify-between items-center mb-4 mt-6">
        <h1 className="text-2xl font-bold font-cairo">Empresas por Regime</h1>
        <div className="flex w-1/3 sm:w-1/4 md:w-1/5 gap-2">
          <input
            type="text"
            placeholder="Pesquisar por empresa..."
            className="border border-gray-300 rounded-sm p-2 w-full"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
      </div>

      <div className="flex flex-wrap gap-4 justify-center items-center mb-4 mt-6">
        <button
          className="shadow-md rounded-sm h-10 px-4 mb-2 sm:mb-0 sm:w-auto w-full transform transition-all duration-300 hover:scale-105 hover:bg-blue-500 hover:text-white"
          onClick={() => setRamoSelecionado(null)}
        >
          Todos
        </button>
        <button
          className="shadow-md rounded-sm h-10 px-4 mb-2 sm:mb-0 sm:w-auto w-full transform transition-all duration-300 hover:scale-105 hover:bg-blue-500 hover:text-white"
          onClick={() => setRamoSelecionado("Comércio")}
        >
          Comércio
        </button>
        <button
          className="shadow-md rounded-sm h-10 px-4 mb-2 sm:mb-0 sm:w-auto w-full transform transition-all duration-300 hover:scale-105 hover:bg-blue-500 hover:text-white"
          onClick={() => setRamoSelecionado("Serviços")}
        >
          Serviços
        </button>
        <button
          className="shadow-md rounded-sm h-10 px-4 mb-2 sm:mb-0 sm:w-auto w-full transform transition-all duration-300 hover:scale-105 hover:bg-blue-500 hover:text-white"
          onClick={() => setRamoSelecionado("Industria")}
        >
          Industria
        </button>
        <button
          className="shadow-md rounded-sm h-10 px-4 mb-2 sm:mb-0 sm:w-auto w-full transform transition-all duration-300 hover:scale-105 hover:bg-blue-500 hover:text-white"
          onClick={() => setRamoSelecionado("Construção")}
        >
          Construção
        </button>
        <button
          className="shadow-md rounded-sm h-10 px-4 mb-2 sm:mb-0 sm:w-auto w-full transform transition-all duration-300 hover:scale-105 hover:bg-blue-500 hover:text-white"
          onClick={() => setRamoSelecionado("Doméstica")}
        >
          Doméstico
        </button>
        <button
          className="shadow-md rounded-sm h-10 px-4 mb-2 sm:mb-0 sm:w-auto w-full transform transition-all duration-300 hover:scale-105 hover:bg-blue-500 hover:text-white"
          onClick={() => setRamoSelecionado("Isenta de IRPJ")}
        >
          Agrícola
        </button>
        <button
          className="shadow-md rounded-sm h-10 px-4 mb-2 sm:mb-0 sm:w-auto w-full transform transition-all duration-300 hover:scale-105 hover:bg-blue-500 hover:text-white"
          onClick={() => setRamoSelecionado("Desconhecido")}
        >
          Desconhecido
        </button>
      </div>

      <div className="overflow-auto flex flex-col">
        <table className="min-w-full table-auto border-separate border-spacing-0.5">
          <thead>
            <tr>
              <th className="px-4 py-2 border-b cursor-pointer"></th>
              <th
                className="px-4 py-2 border-b cursor-pointer"
                onClick={() => requestSort("nome_empresa")}
              >
                Nome {renderSortArrow("nome_empresa")}
              </th>
              <th
                className="px-4 py-2 border-b cursor-pointer"
                onClick={() => requestSort("ramo_atividade")}
              >
                Ramo de Atividade {renderSortArrow("ramo_atividade")}
              </th>
              <th
                className="px-4 py-2 border-b cursor-pointer"
                onClick={() => requestSort("cnpj")}
              >
                CPF/CNPJ {renderSortArrow("cnpj")}
              </th>
            </tr>
          </thead>
          <tbody>
            {sortEmpresas(filtrarEmpresas() || []).map((empresa, index) => (
              <tr key={index} className="hover:bg-gray-100">
                <td className="px-4 py-2 border-b">{index + 1}</td>
                <td className="px-4 py-2 border-b">{empresa.nome_empresa}</td>
                <td className="px-4 py-2 border-b">{empresa.ramo_atividade}</td>
                <td className="px-4 py-2 border-b">{formatCNPJorCPF(empresa.cnpj)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}