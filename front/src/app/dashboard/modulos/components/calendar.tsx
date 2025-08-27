"use client";

import { useState, useEffect, useRef } from "react";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import { ptBR } from "date-fns/locale";  // Importando o locale do PT-BR
import Image from "next/image"; // Para carregar o ícone no Next.js

export default function PeriodCalendar({
  onPeriodChange, // Função de callback para enviar o período para o componente pai
}: {
  onPeriodChange: (startDate: Date | null, endDate: Date | null) => void;
}) {
  const [startDate, setStartDate] = useState<Date | null>(null);
  const [endDate, setEndDate] = useState<Date | null>(null);
  const [isOpen, setIsOpen] = useState(false);
  const calendarRef = useRef<HTMLDivElement | null>(null);

  const handleChange = (dates: [Date | null, Date | null]) => {
    const [start, end] = dates;

    if (start && end) {
      setStartDate(start);
      setEndDate(end);
      setIsOpen(false); // Fecha o calendário após a seleção

      // Envia os dados do período selecionado para o componente pai
      onPeriodChange(start, end);
    } else {
      setStartDate(start);
      setEndDate(end);
    }
  };

  // Função para fechar ao clicar fora
  const handleClickOutside = (event: MouseEvent) => {
    if (calendarRef.current && !calendarRef.current.contains(event.target as Node)) {
      setIsOpen(false);
    }
  };

  // Função para fechar ao pressionar ESC
  const handleKeyDown = (event: KeyboardEvent) => {
    if (event.key === "Escape") {
      setIsOpen(false);
    }
  };

  // Adiciona e remove os event listeners
  useEffect(() => {
    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
      document.addEventListener("keydown", handleKeyDown);
    } else {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen]);

  return (
    <div className="relative flex flex-row gap-4 items-center">
      {/* Campo para data inicial */}
      <input
        type="text"
        value={startDate ? startDate.toLocaleDateString("pt-BR") : ""}
        onClick={() => setIsOpen(!isOpen)}
        onChange={(e) => setStartDate(new Date(e.target.value))}
        className="p-2 rounded-lg border border-gray-300 bg-white shadow-md hover:bg-gray-100 transition w-32"
        placeholder="Data inicial"
      />

      {/* Campo para data final */}
      <input
        type="text"
        value={endDate ? endDate.toLocaleDateString("pt-BR") : ""}
        onClick={() => setIsOpen(!isOpen)}
        onChange={(e) => setEndDate(new Date(e.target.value))}
        className="p-2 rounded-lg border border-gray-300 bg-white shadow-md hover:bg-gray-100 transition w-32"
        placeholder="Data final"
      />

      {/* Date Picker */}
      {isOpen && (
        <div
          ref={calendarRef} // Referência para capturar clique fora
          className="absolute top-full mt-2 right-0 left-auto z-50 bg-white border rounded-lg shadow-lg p-4"
        >
          <DatePicker
            selected={startDate}
            onChange={handleChange}
            startDate={startDate}
            endDate={endDate}
            selectsRange
            inline
            maxDate={new Date()} // Limita a data final ao dia atual
            locale={ptBR} // Define o calendário em português
          />
        </div>
      )}
    </div>
  );
}