import { useState, useEffect } from "react";
import { FetchListaContadores } from "@/src/utils/fetch-lista-contadores";
import { on } from "events";

interface Empresa {
  codigo_empresa: number;
  nome_empresa: string;
  cnpj: string;
  escritorios: { codigo_escritorio: number; nome_escritorio: string }[]; // Array de escritórios
  contador: number; // Número do contador
  valor: number; // Adicionando valor para somar
}

interface SelectEmpresasProps {
  onSelectEscritorio: (selectedEscritorio: number | null) => void; // Defina a função de callback
}

export default function SelectEmpresasComponent({ onSelectEscritorio }: SelectEmpresasProps) {
  const [contadores, setContadores] = useState<any[]>([]); // Lista de contadores com os dados da API
  const [selectOptions, setSelectOptions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedContador, setSelectedContador] = useState<number | null>(2);

  // Função para buscar os contadores
  const getContadores = async () => {
    try {
      const data = await FetchListaContadores();
      if (Array.isArray(data.contadores)) {
        setContadores(data.contadores);
      } else {
        console.log('Contadores não é um array', data.contadores);
      }
    } catch (error) {
      console.error("Erro ao buscar contadores:", error);
    }
  };

  // Função para remover abreviações dos nomes e substituir o nome "FRANCISCO" por "ASSESSORIA OFFICE CONTÁBIL"
  const normalizeName = (name: string) =>     {
    // Se o nome for "FRANCISCO ORLANDO SILVEIRA PEREIRA" ou uma abreviação, substitui por "ASSESSORIA OFFICE CONTÁBIL"
    if (name.includes("FRANCISCO ORLANDO SILVEIRA PEREIRA") || name.includes("FCO.")) {
      return "ASSESSORIA OFFICE CONTÁBIL";
    }
    return name.toUpperCase(); // Mantém o nome em maiúsculas
  };

  // Agrupar contadores com o mesmo nome
  const associateContadoresComEmpresas = () => {
    const groupedByContador = contadores.reduce((acc, contador) => {
      const { codi_cont, nome_con, valor } = contador;

      const normalizedName = normalizeName(nome_con); // Normaliza o nome

      if (!acc[normalizedName]) {
        acc[normalizedName] = {
          nomeContador: normalizedName,
          codiContadores: [codi_cont], // Lista de codi_cont associados ao nome do contador
          totalValor: valor || 0, // Inicializa a soma com o valor do contador
        };
      } else {
        acc[normalizedName].codiContadores.push(codi_cont); // Adiciona o contador à lista
        acc[normalizedName].totalValor += valor || 0; // Soma o valor dos contadores agrupados
      }

      return acc;
    }, {} as Record<string, { nomeContador: string; codiContadores: number[]; totalValor: number }>);

    // Transformar o objeto em uma lista para o select
    const selectData = Object.keys(groupedByContador).map((nomeContador) => ({
      nomeContador: nomeContador,
      codiContadores: groupedByContador[nomeContador].codiContadores,
      totalValor: groupedByContador[nomeContador].totalValor, // Adiciona o total dos valores dos contadores
    }));

    setSelectOptions(selectData);
  };
  console.log("Select Options", selectOptions);
  console.log(selectedContador)

  const handleSelectChange = (event: React.ChangeEvent<HTMLSelectElement>) => {
    const selectedValue = event.target.value;
    if (selectedValue === "all") {
      // Caso a opção "Todos" seja selecionada, passa null para o onSelectEscritorio
      setSelectedContador(null);
      onSelectEscritorio(null); // Chama a função de callback com null (todos os escritórios)
    } else {
      // Quando selecionar "ASSESSORIA OFFICE CONTÁBIL", vamos pegar todos os codiContadores associados
      const selectedContadorData = selectOptions.find(option => option.codiContadores.includes(Number(selectedValue)));

      if (selectedContadorData) {
        // Aqui selecionamos todos os codiContadores do grupo
        setSelectedContador(selectedContadorData.codiContadores[0]); // Apenas para manter a seleção no select
        onSelectEscritorio(selectedContadorData.codiContadores); // Passa todos os codiContadores para a função de callback
      }
    }
  };

  useEffect(() => {
    getContadores();
  }, []);

  useEffect(() => {
    if (contadores.length > 0) {
      associateContadoresComEmpresas();
      setLoading(false);
    }
  }, [contadores]);

  if (loading) return <p>Carregando...</p>;

  return (
    <div className="p-2">
      <div className="flex items-center justify-center p-2 bg-white w-[334px] h-[36px] rounded-md">
        <select
          className="w-[318px] font-cairo text-sm font-semibold"
          onChange={handleSelectChange}
          value={selectedContador || "all"} // Quando não há contador selecionado, o valor é "all"
        >
          {selectOptions.map((group) => (
            <option key={group.nomeContador} value={group.codiContadores[0]}>
              {group.nomeContador} {/* Exibe o nome do contador */}
            </option>
          ))}
          <option value="all">TODOS</option> {/* Opção para selecionar contador */}
        </select>
      </div>
    </div>
  );
}