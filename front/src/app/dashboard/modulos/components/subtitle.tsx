import SelectEmpresasComponent from "./select-empresas";
import PeriodCalendar from "./calendar";

export default function SubTitle({
  title,
  onEscritorioSelect,
  onPeriodChange, // Adicionando a prop
}: {
  title: string;
  onEscritorioSelect: (escritorioId: number | null) => void;
  onPeriodChange: (startDate: Date | null, endDate: Date | null) => void; // Definindo o tipo da função de callback
}) {
  // Função para lidar com a exportação do período
  const handlePeriodChange = (startDate: Date | null, endDate: Date | null) => {
    console.log("Período selecionado:", startDate, endDate);
    // Chama a função passada como prop para informar o componente pai
    onPeriodChange(startDate, endDate);
  };

  return (
    <div className="h-[85px] flex flex-row items-center p-4 gap-8 border-b border-black/10 ">
      <span className="text-[32px] leading-8 font-cairo font-semibold text-black text-left ">
        {title}
      </span>
      <SelectEmpresasComponent onSelectEscritorio={onEscritorioSelect} />
      <PeriodCalendar onPeriodChange={handlePeriodChange} />
    </div>
  );
}