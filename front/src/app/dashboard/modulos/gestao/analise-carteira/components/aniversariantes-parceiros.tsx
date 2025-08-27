import { useState } from "react";

interface Cliente {
  aniversariante_cadastro: {
    empresas: {
      nome: string;
      data_cadastro: string;
      data_inicio_atividades: string;
    }[];
  };
  aniversariante_inicio_atividades: {
    empresas: [];
  };
}

export default function AniversariantesParceiros({ clientes }: { clientes: Cliente[] | null }) {
  const aniversariante_cadastro = clientes?.aniversariante_cadastro.empresas || [];

  // Estado para controle da ordenação
  const [sortConfig, setSortConfig] = useState<{ key: string; direction: "asc" | "desc" }>({
    key: "nome", // Ordenação inicial pela coluna nome
    direction: "asc", // Ordem ascendente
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
  const sortedClientes = aniversariante_cadastro.sort((a, b) => {
    const aValue = a[sortConfig.key];
    const bValue = b[sortConfig.key];

    if (sortConfig.key === "nome") {
      return sortConfig.direction === "asc" ? aValue.localeCompare(bValue) : bValue.localeCompare(aValue);  // Ordena por nome
    }

    if (sortConfig.key === "data_cadastro" || sortConfig.key === "data_inicio_atividades") {
      const aDate = new Date(aValue);
      const bDate = new Date(bValue);
      return sortConfig.direction === "asc" ? aDate - bDate : bDate - aDate;  // Ordena por data
    }

    return 0;
  });

  return (
    <div className="flex flex-col gap-4 overflow-x-auto max-h-[1000px] w-full">
      <table>
        <thead>
          <tr>
            <th></th>
            <th
              className="cursor-pointer"
              onClick={() => sortData("nome")}
            >
              Empresa
              {sortConfig.key === "nome" && (sortConfig.direction === "asc" ? " ↑" : " ↓")}
            </th>
            <th>Data de Início de parceria</th>
            <th>Anos de parceria</th>
            <th
              className="cursor-pointer"
              onClick={() => sortData("data_inicio_atividades")}
            >
              Data de Início de atividades
              {sortConfig.key === "data_inicio_atividades" && (sortConfig.direction === "asc" ? " ↑" : " ↓")}
            </th>
            <th>Anos de Atividade</th>
          </tr>
        </thead>
        <tbody className="font-cairo text-center">
          {sortedClientes.map((item: any, index: number) => {
            const anosParceria =
              new Date().getFullYear() - new Date(item.data_cadastro).getFullYear() > 0
                ? new Date().getFullYear() - new Date(item.data_cadastro).getFullYear()
                : 1;
            const anosAtividade =
              new Date().getFullYear() - new Date(item.data_inicio_atividades).getFullYear() > 0
                ? new Date().getFullYear() - new Date(item.data_inicio_atividades).getFullYear()
                : 1;

            const textoParceria = anosParceria === 1 ? `${anosParceria} ano` : `${anosParceria} anos`;
            const textoAtividade = anosAtividade === 1 ? `${anosAtividade} ano` : `${anosAtividade} anos`;

            const colorLine = () => {
              // Extraindo o dia e o mês da data de nascimento e da data atual
              const data = new Date(item.data_cadastro);
              const hoje = new Date();

              // Verificando se o dia e o mês da data de nascimento correspondem ao dia e mês atuais
              if (data.getDate() === hoje.getDate() && data.getMonth() === hoje.getMonth()) {
                return "bg-[#D1FAE5] text-[#10B981] font-semibold"; // Se for o aniversário de hoje
              }

              return "text-grafite font-normal"; // Caso contrário
            };

            return (
              <tr key={index} className={`border-solid border-black border-[0.3px] box-border ${colorLine()}`}>
                <td>{index + 1}</td>
                <td>{item.nome}</td>
                <td>{formatDateBr(item.data_cadastro)}</td>
                <td>{textoParceria}</td>
                <td>{formatDateBr(item.data_inicio_atividades)}</td>
                <td>{textoAtividade}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
    
  );
}