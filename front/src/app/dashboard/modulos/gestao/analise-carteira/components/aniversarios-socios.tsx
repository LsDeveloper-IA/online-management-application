import { useState, useEffect } from "react";

interface Socios {
  socio: string;
  empresas: [number];
  data_nascimento: string;
}

export default function AniversariantesSocios({ clientes }: { clientes: Socios[] | null }) {
  // Estado para controle da ordenação
  const [sortConfig, setSortConfig] = useState<{ key: string; direction: "asc" | "desc" }>({
    key: "data_nascimento",  // Inicialmente, ordenado por data_nascimento
    direction: "asc",        // Ordem ascendente
  });

  // Função para formatar a data
  function formatDateBr(dateString: string) {
    if (!dateString) return "";

    const date = new Date(dateString);
    if (isNaN(date.getTime())) return dateString; // Se não for uma data válida, retorna como veio

    const dia = String(date.getDate()).padStart(2, "0");
    const mes = String(date.getMonth() + 1).padStart(2, "0"); // mês começa em 0
    const ano = date.getFullYear();

    return `${dia}/${mes}/${ano}`;
  }

  // Função para ordenar os dados
  const sortData = (key: string) => {
    const direction = sortConfig.direction === "asc" ? "desc" : "asc";  // Alterna entre 'asc' e 'desc'
    setSortConfig({ key, direction });
  };

  // Função para ordenar os dados
  const sortedClientes = (clientes || []).sort((a, b) => {
    const aValue = a[sortConfig.key];
    const bValue = b[sortConfig.key];
    if (sortConfig.key === "data_nascimento") {
      const aDate = new Date(aValue);
      const bDate = new Date(bValue);
      return sortConfig.direction === "asc" ? aDate - bDate : bDate - aDate;  // Ordena as datas
    }
    return sortConfig.direction === "asc" ? aValue.localeCompare(bValue) : bValue.localeCompare(aValue);  // Ordena por string
  });

  return (
    <div className="flex flex-col gap-4 overflow-x-auto max-h-[1000px] w-full">
      <table>
        <thead>
          <tr>
            <th></th>
            <th
              className="cursor-pointer"
              onClick={() => sortData("socio")}
            >
              Sócio
              {sortConfig.key === "socio" && (sortConfig.direction === "asc" ? " ↑" : " ↓")}
            </th>
            <th
              className="cursor-pointer"
              onClick={() => sortData("data_nascimento")}
            >
              Data de Nascimento
              {sortConfig.key === "data_nascimento" && (sortConfig.direction === "asc" ? " ↑" : " ↓")}
            </th>
            <th>Idade</th>
          </tr>
        </thead>
        <tbody className="font-cairo text-center">
          {sortedClientes.map((item, index) => {
            const anosParceria =
              new Date().getFullYear() - new Date(item.data_nascimento).getFullYear() > 0
                ? new Date().getFullYear() - new Date(item.data_nascimento).getFullYear()
                : 1;

            const textoParceria = anosParceria === 1 ? `${anosParceria} ano` : `${anosParceria} anos`;

            const colorLine = () => {
              // Extraindo o dia e o mês da data de nascimento e da data atual
              const nascimento = new Date(item.data_nascimento);
              const hoje = new Date();

              // Verificando se o dia e o mês da data de nascimento correspondem ao dia e mês atuais
              if (nascimento.getDate() === hoje.getDate() && nascimento.getMonth() === hoje.getMonth()) {
                return "bg-[#D1FAE5] text-[#10B981] font-semibold"; // Se for o aniversário de hoje
              }

              return "text-grafite font-normal"; // Caso contrário
            };

            return (
              <tr key={index} className={`border-solid border-black border-[0.3px] box-border ${colorLine()}`}>
                <td>{index + 1}</td>
                <td>{item.socio.toUpperCase()}</td>
                <td>{formatDateBr(item.data_nascimento)}</td>
                <td>{textoParceria}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}