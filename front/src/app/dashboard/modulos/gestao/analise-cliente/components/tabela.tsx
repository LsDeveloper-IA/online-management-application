"use client";
import React from "react";
import { useState, useMemo } from "react";



export default function TabelaDadosClientes({
  clientes,
  startDate,
  endDate,
  codigo,
  activeMenu, // Passando o activeMenu que define a situação
}: {
  clientes: any[];
  loading: boolean;
  startDate: string | null;
  endDate: string | null;
  codigo: number | null;
  activeMenu: string | null;  // Verificando qual situação
}) {
  const [activeMenuState, setActiveMenuState] = useState<string | null>("Ativo");  // Inicializa com "Ativo"
  const [currentPage, setCurrentPage] = useState(1); // Página atual
  const itemsPerPage = 5; // Itens por página


  const LinhaCliente = React.memo(({ cliente, faturamento, months, tipo }) => {
    // Função para renderizar as células de cada mês dependendo do tipo
    const renderCells = () => {
      switch (tipo) {
        case "Faturamento":
          return faturamento.map((total, monthIndex) => (
            <td key={monthIndex} className="p-[10px] text-right border-grafite border-solid border-r-[0.3px] border-l-[0.3px] box-border">
              {total ? total.toLocaleString("pt-BR", { style: "currency", currency: "BRL" }) : "R$ 0,00"}
            </td>
            
          ));
        case "Tempo Gasto":
          return faturamento.map((tempo, monthIndex) => (
            <td key={monthIndex} className="p-[10px] text-right border-grafite border-solid border-r-[0.3px] border-l-[0.3px] box-border">
              {tempo} {/* Exibe o tempo gasto */}
            </td>
          ));

        case "Variação de Faturamento":
          return faturamento.map((total, monthIndex) => (
            <td key={monthIndex} className="p-[10px] text-right border-grafite border-solid border-r-[0.3px] border-l-[0.3px] box-border">
              {total ? total.toFixed(2) + "%" : "0%"} {/* Exibe a variação de faturamento em % */}
            </td>
          ));

        default:
          return null;

        case "Importações":
          return faturamento.map((total, monthIndex) => (
            <td key={monthIndex} className="p-[10px] text-right border-grafite border-solid border-r-[0.3px] border-l-[0.3px] box-border">
              {total} {/* Exibe o total de importações */}
            </td>
          ));
        case "Lançamentos Manuiais":
          return faturamento.map((total, monthIndex) => (
            <td key={monthIndex} className="p-[10px] text-right border-grafite border-solid border-r-[0.3px] border-l-[0.3px] box-border">
              {total} {/* Exibe o total de lançamentos manuais */}
            </td>
          ));
        case "Vinculos de Folhas":
          return faturamento.map((total, monthIndex) => (
            <td key={monthIndex} className="p-[10px] text-right border-grafite border-solid border-r-[0.3px] border-l-[0.3px] box-border">
              {total} {/* Exibe o total de vínculos de folhas */}
            </td>
          ));
        case "Notas Fiscais Emitidas":
          return faturamento.map((total, monthIndex) => (
            <td key={monthIndex} className="p-[10px] text-right border-grafite border-solid border-r-[0.3px] border-l-[0.3px] box-border">
              {total} {/* Exibe o total de notas fiscais emitidas */}
            </td>
          ));
        case "Notas Fiscais Movimentadas":
          return faturamento.map((total, monthIndex) => (
            <td key={monthIndex} className="p-[10px] text-right border-grafite border-solid border-r-[0.3px] border-l-[0.3px] box-border">
              {total} {/* Exibe o total de notas fiscais movimentadas */}
            </td>
          ));
        case "Faturamento Escritório":
          return faturamento.map((total, monthIndex) => (
            <td key={monthIndex} className="p-[10px] text-right border-grafite border-solid border-r-[0.3px] border-l-[0.3px] box-border">
              {total ? total.toLocaleString("pt-BR", { style: "currency", currency: "BRL" }) : "R$ 0,00"} {/* Exibe o faturamento do escritório */}
            </td>
          ));
        case "Custo Operacional":
          return faturamento.map((total, monthIndex) => (
            <td key={monthIndex} className="p-[10px] text-right border-grafite border-solid border-r-[0.3px] border-l-[0.3px] box-border">
              {total ? total.toLocaleString("pt-BR", { style: "currency", currency: "BRL" }) : "R$ 0,00"} {/* Exibe o custo operacional */}
            </td>
          ));
        case "Rentabilidade Operacional":
          return faturamento.map((total, monthIndex) => (
            <td
              key={monthIndex}
              className={`p-[10px] text-right border-grafite border-solid border-r-[0.3px] border-l-[0.3px] box-border ${
                total && total < 0
                  ? "bg-red-200 text-red-600" // Fundo vermelho e texto vermelho se o valor for negativo
                  : "bg-green-200 text-green-600" // Fundo verde e texto verde se o valor for positivo
              }`}
            >
              {total ? total.toLocaleString("pt-BR", { style: "currency", currency: "BRL" }) : "R$ 0,00"}
            </td>
          ));
      }
    };

    const renderTotalAcumulado = () => {
      switch (tipo) {
        case "Faturamento":
          return (
            <td className="p-[10px] text-right border-grafite border-solid border-r-[0.3px] border-l-[0.3px] box-border">
              {faturamento.reduce((acc, total) => acc + (total || 0), 0).toLocaleString("pt-BR", { style: "currency", currency: "BRL" })}
            </td>
          );

        case "Variação de Faturamento":
          const totalVariacao = faturamento.reduce((acc, total) => acc + (total || 0), 0);
          return (
            <td className="p-[10px] text-right border-grafite border-solid border-r-[0.3px] border-l-[0.3px] box-border">
              {(totalVariacao / faturamento.length).toFixed(2)}%
            </td>
          );

        case "Tempo Gasto":
          const totalTempo = faturamento.reduce((acc, tempo) => {
            const [horas, minutos, segundos] = tempo.split(":").map(Number);
            return acc + horas * 3600 + minutos * 60 + segundos; // Converte tudo para segundos
          }, 0);

          const horas = Math.floor(totalTempo / 3600);
          const minutos = Math.floor((totalTempo % 3600) / 60);
          const segundos = totalTempo % 60;

          return (
            <td className="p-[10px] text-right border-grafite border-solid border-r-[0.3px] border-l-[0.3px] box-border">
              {`${String(horas).padStart(2, '0')}:${String(minutos).padStart(2, '0')}:${String(segundos).padStart(2, '0')}`}
            </td>
          );

        case "Importações":
          return (
            <td className="p-[10px] text-right border-grafite border-solid border-r-[0.3px] border-l-[0.3px] box-border">
              {faturamento.reduce((acc, total) => acc + (total || 0), 0)}
            </td>
          );

        case "Lançamentos Manuiais":
          return (
            <td className="p-[10px] text-right border-grafite border-solid border-r-[0.3px] border-l-[0.3px] box-border">
              {faturamento.reduce((acc, total) => {
                const totalNumerico = parseFloat(total.replace('%', '').replace(',', '.')) || 0;
                return acc + totalNumerico;
              }, 0).toFixed(2)}%
            </td>
          );

        case "Vinculos de Folhas":
          return (
            <td className="p-[10px] text-right border-grafite border-solid border-r-[0.3px] border-l-[0.3px] box-border">
              {faturamento.reduce((acc, total) => acc + (total || 0), 0)}
            </td>
          );

        case "Notas Fiscais Emitidas":
          return (
            <td className="p-[10px] text-right border-grafite border-solid border-r-[0.3px] border-l-[0.3px] box-border">
              {faturamento.reduce((acc, total) => acc + (total || 0), 0)}
            </td>
          );

        case "Notas Fiscais Movimentadas":
          return (
            <td className="p-[10px] text-right border-grafite border-solid border-r-[0.3px] border-l-[0.3px] box-border">
              {faturamento.reduce((acc, total) => acc + (total || 0), 0)}
            </td>
          );

        case "Faturamento Escritório":
          return (
            <td className="p-[10px] text-right border-grafite border-solid border-r-[0.3px] border-l-[0.3px] box-border">
              {faturamento.reduce((acc, total) => acc + (total || 0), 0).toLocaleString("pt-BR", { style: "currency", currency: "BRL" })}
            </td>
          );

        case "Custo Operacional":
          return (
            <td className="p-[10px] text-right border-grafite border-solid border-r-[0.3px] border-l-[0.3px] box-border">
              {faturamento.reduce((acc, total) => acc + (total || 0), 0).toLocaleString("pt-BR", { style: "currency", currency: "BRL" })}
            </td>
          );

        case "Rentabilidade Operacional":
          const rentabilidade = faturamento.reduce((acc, total) => acc + (total || 0), 0);
          const isNegative = rentabilidade < 0;

          return (
            <td
              className={`p-[10px] text-right border-grafite border-solid border-r-[0.3px] border-l-[0.3px] box-border ${
                isNegative ? 'bg-red-200 text-red-600' : 'bg-green-200 text-green-600'
              }`}
            >
              {rentabilidade.toLocaleString("pt-BR", { style: "currency", currency: "BRL" })}
            </td>
          );

        default:
          return null;
      }
    };

    return (
      <tr className="border-grafite border-solid border-b-[0.3px] box-border" key={cliente.codigo_empresa}>
        <td className="w-[400px] h-9 p-[10px] text-center border-grafite border-solid border-r-[0.3px] border-l-[0.3px] box-border">
          {tipo === "Variação de Faturamento" ? "Variação de Faturamento" : tipo === "Tempo Gasto" ? "Tempo Gasto no Sistema" : tipo === "Importações"? "Lançamentos": tipo === "Lançamentos Manuiais" ? "% de Lançamentos Manuais" : tipo === "Vinculos de Folhas" ? "Vinculos de Folhas Ativos" : tipo === "Notas Fiscais Emitidas" ? "Notas Fiscais Emitidas" : tipo === "Notas Fiscais Movimentadas" ? "Total de Notas Fiscais Movimentadas" : tipo === "Faturamento Escritório" ? "Faturamento do Escritório" : tipo === "Custo Operacional" ? "Custo Operacional" : tipo === "Rentabilidade Operacional" ? "Rentabilidade Operacional" : "Faturamento da Empresa"}
        </td>

        {/* Renderiza as células de acordo com o tipo */}
        {renderCells()}

        {/* Renderiza o total acumulado para a linha */}

        {renderTotalAcumulado()}

      </tr>
    );
  });

  LinhaCliente.displayName = "LinhaCliente"; // Nomeando o componente para facilitar o debug

  // Função para formatar as datas para 'MMM/YYYY'
  const formatDate = (date: string | null) => {
    if (!date) return "";

    // Usa Date.UTC() para garantir que a data seja criada corretamente sem considerar o fuso horário
    const [year, month, day] = date.split("-"); // Separa a data no formato 'YYYY-MM-DD'
    const formattedDate = new Date(Date.UTC(parseInt(year), parseInt(month) - 1, parseInt(day))); // Usando Date.UTC para definir a data corretamente

    const options = { year: "numeric", month: "short" };
    return formattedDate.toLocaleDateString("pt-BR", options); // Exemplo 'abr/2025'
  };


  const getMonthsInRange = (startDate: string | null, endDate: string | null) => {
    if (!startDate || !endDate) return [];

    // Ajusta a data para o primeiro dia do mês
    const start = new Date(Date.UTC(
      parseInt(startDate.substring(0, 4)),   // Ano
      parseInt(startDate.substring(5, 7)), // Mês (0-based, então subtrai 1)
      1,  // Primeiro dia do mês
      0, 0, 0, 0  // Hora, minutos, segundos, milissegundos
    ));

    const end = new Date(Date.UTC(
      parseInt(endDate.substring(0, 4)),   // Ano
      parseInt(endDate.substring(5, 7)), // Mês (0-based)
      1,  // Primeiro dia do mês
      0, 0, 0, 0  // Hora, minutos, segundos, milissegundos
    ));

    // Garante que a data de start seja o primeiro dia do mês
    start.setDate(1);

    // Garante que o final seja o primeiro dia do próximo mês
    end.setMonth(end.getMonth());

    const months = [];
    // Adiciona apenas os meses que estão dentro do intervalo
    while (start < end) {
      months.push(new Date(start)); // Adiciona o mês atual ao array
      start.setMonth(start.getMonth() + 1); // Avança para o próximo mês
    }

    return months;
  };
  
  // Obter todos os meses dentro do intervalo
  const months = getMonthsInRange(startDate, endDate);

  const getFaturamentoTotal = (cliente: any, monthKey: string) => {
    const faturamento = cliente.faturamento?.[monthKey];// Acessa o faturamento para o mês específico
    const total = faturamento ? faturamento[0] : 0; // Acessa o valor de faturamento, que é o primeiro item do array
    return total; // Retorna o valor
  };

  const getFaturamentoVariação = (cliente: any, monthKey: string) => { 
    const faturamento = cliente.faturamento?.[monthKey];
    const total = faturamento ? parseFloat(faturamento[1].replace('%', '').replace(',', '.')) : 0;
    return total; // Retorna o valor
  }

  // Função para obter o tempo gasto no sistema
  const getTempoGasto = (cliente: any, monthKey: string) => {
    const tempoSegundos = cliente.atividades?.[monthKey]; // Assume que o tempo vem em segundos

    if (tempoSegundos || tempoSegundos === 0) {
      // Converte o tempo de segundos para horas, minutos e segundos
      const horas = Math.floor(tempoSegundos / 3600);
      const minutos = Math.floor((tempoSegundos % 3600) / 60);
      const segundos = tempoSegundos % 60;

      // Formata como "hh:mm:ss h"
      return `${String(horas).padStart(2, '0')}:${String(minutos).padStart(2, '0')}:${String(segundos).padStart(2, '0')}`;
    }

    return "00:00:00"; // Retorna o valor padrão caso o tempo não esteja presente
  };

  const getImportacoes = (cliente: any, monthKey: string) => { 
    const entradas = cliente.importacoes?.entradas?.[monthKey] || 0;
    const saidas = cliente.importacoes?.saidas?.[monthKey] || 0;
    const servicos = cliente.importacoes?.servicos?.[monthKey] || 0;
    const lancamentos = cliente.importacoes?.lancamentos?.[monthKey] || 0;
    const lancamentosManuais = cliente.importacoes?.lancamentos_manuais?.[monthKey] || 0;
    
    return entradas + saidas + servicos + lancamentos + lancamentosManuais; // Exibe 0 caso não haja importações
  };
    
  const getLancamentoManuais = (cliente: any, monthKey: string) => {
    const totalLancamentos = getImportacoes(cliente, monthKey); // Obtém o total de importações
    const lancamentosManuais = cliente.importacoes?.lancamentos_manuais?.[monthKey] || 0;

    // Calculando a porcentagem de lançamentos manuais
    const porcentagemManuais = totalLancamentos > 0
      ? ((lancamentosManuais / totalLancamentos) * 100).toFixed(2) // Calcula e limita para 2 casas decimais
      : 0;

    return `${porcentagemManuais}%`; // Retorna a porcentagem em formato de string
  };

  const getVinculosFolha = (cliente: any, monthKey: string) => {
    const vinculos = cliente.empregados?.[monthKey] || 0;
    return vinculos; // Exibe 0 caso não haja vínculos
  }

  const getNotasFiscaisEmitidas = (cliente: any, monthKey: string) => {
    
    const notasEmitidasSaidas = cliente.importacoes?.saidas?.[monthKey] || 0;
    const notasEmitidasServicos = cliente.importacoes?.servicos?.[monthKey] || 0;
    return notasEmitidasSaidas + notasEmitidasServicos; // Exibe 0 caso não haja notas fiscais emitidas
  }

  const getNotasFiscaisMovimentadas = (cliente: any, monthKey: string) => { 
    const entradas = cliente.importacoes?.entradas?.[monthKey] || 0;
    const saidas = cliente.importacoes?.saidas?.[monthKey] || 0;
    const servicos = cliente.importacoes?.servicos?.[monthKey] || 0;

    return entradas + saidas + servicos; // Exibe 0 caso não haja notas fiscais movimentadas
  }

  const getFaturamentoEscritorio = (cliente: any) => {
    // Filtra o escritório específico com id 699
    const faturamentoEscritorio = cliente.escritorios?.find((item: any) => item.escritorio === 699);

    if (faturamentoEscritorio) {
      // Retorna o valor do faturamento, ou 0 se não encontrar
      return parseInt(faturamentoEscritorio.valor_contrato) || 0;
    }

    return 0; // Se não encontrar o escritório ou o valor
  };

  const getRentabilidadeOperacional = (cliente: any, monthKey: string) => {
    const faturamentoEscritorio = cliente.escritorios?.find((item: any) => item.escritorio === 699);
    
    // Converte o tempo gasto em horas para um valor numérico (em horas)
    const hora = getTempoGasto(cliente, monthKey); // Exemplo de "00:00:00 h"
    const [horas, minutos] = hora.split(":").map(Number); // Converte horas e minutos para números
    const totalHoras = horas + minutos / 60; // Calcula o total de horas em formato decimal
    
    const valorHora = totalHoras * 20.30; // Valor da hora em reais

    if (faturamentoEscritorio) {
      const rentabilidade = faturamentoEscritorio.valor_contrato - valorHora;

      return rentabilidade || 0;
    }

    return 0; // Se não encontrar o escritório, retorna 0
  }

  const getCustoOperacional = (cliente: any, monthKey: string) => { 
    const hora = getTempoGasto(cliente, monthKey); // Exemplo de "00:00:00 h"
    const [horas, minutos] = hora.split(":").map(Number); // Converte horas e minutos para números
    const totalHoras = horas + minutos / 60; // Calcula o total de horas em formato decimal
    const valorHora = totalHoras * 20.30; // Valor da hora em reais

    return valorHora; // Retorna o custo operacional
  }
  
  // Filtra os clientes antes de renderizar, levando em consideração a situação "Ativo" da sidebar

  const filteredClientes = clientes
  .filter((cliente) => {
    const isAtivo = activeMenuState === "Ativo" ? cliente.situacao === "A" : true; // Filtra apenas clientes com situação "Ativo"
    const isNomeMatch = codigo ? cliente.codigo_empresa === codigo : true; // Filtra com base no código da empresa, ou ignora caso contrário

    return isAtivo && isNomeMatch; // Filtra apenas os clientes válidos e com dados completos
  });

  const faturamentoMemorized = useMemo(() => {
    return filteredClientes.map(cliente => {
      const clienteFaturamento = months.map(month => {
        const monthKey = month
          .toLocaleString("pt-BR", { month: "short" })
          .toLowerCase()
          .replace(".", "") + "/" + month.getFullYear(); // Formata 'jan/2025', 'fev/2025', etc.
        return getFaturamentoTotal(cliente, monthKey); // Calcula faturamento para o mês
      });
      return clienteFaturamento; // Retorna os valores de faturamento para cada cliente
    });
  }, [filteredClientes, months]); // Depende de filteredClientes e months, será recalculado apenas quando esses mudarem

  const variacaoFaturamentoMemorized = useMemo(() => {
    return filteredClientes.map(cliente => {
      const clienteVariacao = months.map(month => {
        const monthKey = month
          .toLocaleString("pt-BR", { month: "short" })
          .toLowerCase()
          .replace(".", "") + "/" + month.getFullYear();
        return getFaturamentoVariação(cliente, monthKey); // Calcula variação de faturamento para o mês
      });
      return clienteVariacao;
    });
  }, [filteredClientes, months]); // Depende de filteredClientes e months

  const tempoGastoMemorized = useMemo(() => {
    return filteredClientes.map(cliente => {
      const clienteTempoGasto = months.map(month => {
        const monthKey = month
          .toLocaleString("pt-BR", { month: "short" })
          .toLowerCase()
          .replace(".", "") + "/" + month.getFullYear();
        return getTempoGasto(cliente, monthKey); // Calcula tempo gasto para o mês
      });
      return clienteTempoGasto;
    });
  }, [filteredClientes, months]);

  const ImportacouMemorized = useMemo(() => {
    return filteredClientes.map(cliente => {
      const clienteImportacoes = months.map(month => {
        const monthKey = month
          .toLocaleString("pt-BR", { month: "short" })
          .toLowerCase()
          .replace(".", "") + "/" + month.getFullYear();
        return getImportacoes(cliente, monthKey); // Calcula importações para o mês
      });
      return clienteImportacoes;
    });
  }, [filteredClientes, months]); // Dependências para o cálculo de importações

  const LancamentosManuaisMemorized = useMemo(() => {
    return filteredClientes.map(cliente => {
      const clienteLancamentosManuais = months.map(month => {
        const monthKey = month
          .toLocaleString("pt-BR", { month: "short" })
          .toLowerCase()
          .replace(".", "") + "/" + month.getFullYear();
        return getLancamentoManuais(cliente, monthKey); // Calcula lançamentos manuais para o mês
      });
      return clienteLancamentosManuais;
    });
  }, [filteredClientes, months]);

  const VinculosFolhasMemorized = useMemo(() => { 
    return filteredClientes.map(cliente => {
      const clienteVinculosFolhas = months.map(month => {
        const monthKey = month
          .toLocaleString("pt-BR", { month: "short" })
          .toLowerCase()
          .replace(".", "") + "/" + month.getFullYear();
        return getVinculosFolha(cliente, monthKey); // Calcula vínculos de folhas para o mês
      });
      return clienteVinculosFolhas;
    });
  }, [filteredClientes, months]); // Dependências para o cálculo de vínculos de folhas
  
  const NotasFiscaisEmitidasMemorized = useMemo(() => { 
    return filteredClientes.map(cliente => {
      const clienteNotasFiscais = months.map(month => {
        const monthKey = month
          .toLocaleString("pt-BR", { month: "short" })
          .toLowerCase()
          .replace(".", "") + "/" + month.getFullYear();
        return getNotasFiscaisEmitidas(cliente, monthKey); // Calcula notas fiscais emitidas para o mês
      });
      return clienteNotasFiscais;
    });
   }, [filteredClientes, months]); // Dependências para o cálculo de notas fiscais emitidas

  const NotasFiscaisMovimentadasMemorized = useMemo(() => { 
    return filteredClientes.map(cliente => {
      const clienteNotasFiscais = months.map(month => {
        const monthKey = month
          .toLocaleString("pt-BR", { month: "short" })
          .toLowerCase()
          .replace(".", "") + "/" + month.getFullYear();
        return getNotasFiscaisMovimentadas(cliente, monthKey); // Calcula notas fiscais movimentadas para o mês
      });
      return clienteNotasFiscais;
    });
   }, [filteredClientes, months]); // Dependências para o cálculo de notas fiscais movimentadas

  const FaturamentoEscritorioMemorized = useMemo(() => {
    return filteredClientes.map(cliente => {
      const clienteFaturamento = months.map(month => {
        const monthKey = month
          .toLocaleString("pt-BR", { month: "short" })
          .toLowerCase()
          .replace(".", "") + "/" + month.getFullYear();
        return getFaturamentoEscritorio(cliente); // Calcula faturamento do escritório para o mês
      });
      return clienteFaturamento;
    });
  }, [filteredClientes, months]); // Dependências para o cálculo de faturamento do escritório

  const RentabilidadeOperacionalMemorized = useMemo(() => { 
    return filteredClientes.map(cliente => {
      const clienteRentabilidade = months.map(month => {
        const monthKey = month
          .toLocaleString("pt-BR", { month: "short" })
          .toLowerCase()
          .replace(".", "") + "/" + month.getFullYear();
        return getRentabilidadeOperacional(cliente, monthKey); // Calcula rentabilidade operacional para o mês
      });
      return clienteRentabilidade;
    });
  }, [filteredClientes, months]); // Dependências para o cálculo de rentabilidade operacional

  const CustoOperacionalMemorized = useMemo(() => {
    return filteredClientes.map(cliente => {
      const clienteCustoOperacional = months.map(month => {
        const monthKey = month
          .toLocaleString("pt-BR", { month: "short" })
          .toLowerCase()
          .replace(".", "") + "/" + month.getFullYear();
        return getCustoOperacional(cliente, monthKey); // Calcula custo operacional para o mês
      });
      return clienteCustoOperacional;
    });
  }, [filteredClientes, months]); // Dependências para o cálculo de custo operacional

  return (
    <main className="">
      <div>
        <table className="w-auto table-auto">
          <thead>
            {filteredClientes.map((cliente) => (
              <tr className="bg-white text-grafite font-cairo text-base font-semibold border-grafite border-solid border-b-[0.3px] box-border" key={cliente.codigo_empresa}>
                <th className="w-[400px] h-9 p-[10px]"></th>
                {/* Renderiza os meses calculados */}
                {months.map((month, index) => (
                  <th key={index} className="p-[10px]">
                    {formatDate(month.toISOString())}
                  </th>
                ))}
                <th>Total</th>
            </tr>
            ))}
          </thead>
          <tbody className="">
            {filteredClientes.map((cliente, clienteIndex) => (
              <LinhaCliente
                key={cliente.codigo_empresa}
                cliente={cliente}
                faturamento={faturamentoMemorized[clienteIndex]}
                months={months}
                tipo="Faturamento" // Aqui você pode passar o tipo da linha
              />
            ))}

            {filteredClientes.map((cliente, clienteIndex) => (
              <LinhaCliente
                key={cliente.codigo_empresa}
                cliente={cliente}
                faturamento={variacaoFaturamentoMemorized[clienteIndex]} // ou qualquer outro dado que você precisa passar
                months={months}
                tipo="Variação de Faturamento" // Aqui você pode passar o tipo da linha
              />
            ))}

            {filteredClientes.map((cliente, clienteIndex) => (
              <LinhaCliente
                key={cliente.codigo_empresa}
                cliente={cliente}
                faturamento={tempoGastoMemorized[clienteIndex]}
                months={months}
                tipo="Tempo Gasto"  // Passando o tipo "Tempo Gasto"
              />
            ))}
            {filteredClientes.map((cliente, clienteIndex) => (
              <LinhaCliente
                key={cliente.codigo_empresa}
                cliente={cliente}
                faturamento={ImportacouMemorized[clienteIndex]}
                months={months}
                tipo="Importações"  // Passando o tipo "Importações"
              />
            ))}
            {filteredClientes.map((cliente, clienteIndex) => (
              <LinhaCliente
                key={cliente.codigo_empresa}
                cliente={cliente}
                faturamento={LancamentosManuaisMemorized[clienteIndex]}
                months={months}
                tipo="Lançamentos Manuiais"  // Passando o tipo "Faturamento"
              />
            ))}
            {filteredClientes.map((cliente, clienteIndex) => (
              <LinhaCliente
                key={cliente.codigo_empresa}
                cliente={cliente}
                faturamento={VinculosFolhasMemorized[clienteIndex]}
                months={months}
                tipo="Vinculos de Folhas"  // Passando o tipo "Faturamento"
              />
            ))}
            {filteredClientes.map((cliente, clienteIndex) => (
              <LinhaCliente
                key={cliente.codigo_empresa}
                cliente={cliente}
                faturamento={NotasFiscaisEmitidasMemorized[clienteIndex]}
                months={months}
                tipo="Notas Fiscais Emitidas"  // Passando o tipo "Faturamento"
              />
            ))}
            {filteredClientes.map((cliente, clienteIndex) => (
              <LinhaCliente
                key={cliente.codigo_empresa}
                cliente={cliente}
                faturamento={NotasFiscaisMovimentadasMemorized[clienteIndex]}
                months={months}
                tipo="Notas Fiscais Movimentadas"  // Passando o tipo "Faturamento"
              />
            ))}
            {filteredClientes.map((cliente, clienteIndex) => (
              <LinhaCliente
                key={cliente.codigo_empresa}
                cliente={cliente}
                faturamento={FaturamentoEscritorioMemorized[clienteIndex]}
                months={months}
                tipo="Faturamento Escritório"  // Passando o tipo "Faturamento"
              />
            ))}
            {filteredClientes.map((cliente, clienteIndex) => (
              <LinhaCliente
                key={cliente.codigo_empresa}
                cliente={cliente}
                faturamento={CustoOperacionalMemorized[clienteIndex]}
                months={months}
                tipo="Custo Operacional"  // Passando o tipo "Faturamento"
              />
            ))}
            {filteredClientes.map((cliente, clienteIndex) => (
              <LinhaCliente
                key={cliente.codigo_empresa}
                cliente={cliente}
                faturamento={RentabilidadeOperacionalMemorized[clienteIndex]}
                months={months}
                tipo="Rentabilidade Operacional"  // Passando o tipo "Faturamento"
              />
            ))}
          </tbody>
        </table>

      </div>
    </main>
  );
}