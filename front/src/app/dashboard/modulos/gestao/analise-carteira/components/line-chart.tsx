"use client";

import { useEffect, useState } from "react";
import {
  CartesianGrid,
  Line,
  LineChart,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { fetchEmpresasAtivasNovos } from "@/src/utils/fetch-empresas-ativas-novos";

export default function LineChartComponent({
  selectedDateStart1,
  selectedDateEnd1,
  isActive,
}: {
  selectedDateStart1?: string | null;
  selectedDateEnd1?: string | null;
  isActive: boolean;
}) {
  const [chartData, setChartData] = useState<{ month: string; value: number }[]>([]);

  const generateLast12Months = (end: Date) => {
    const months = [];
    const currentDate = new Date(end);

    for (let i = 0; i < 12; i++) {
      const monthAbbr = currentDate.toLocaleString("default", { month: "short" }).toLowerCase();
      const year = currentDate.getFullYear();
      months.unshift(`${monthAbbr}/${year}`);
      currentDate.setMonth(currentDate.getMonth() - 1);
    }

    return months;
  };

  const processChartData = async () => {
    const today = new Date();
    const endDate = selectedDateEnd1 ? new Date(selectedDateEnd1) : today;
    const startDate = selectedDateStart1
      ? new Date(selectedDateStart1)
      : new Date(endDate.getFullYear() - 1, endDate.getMonth(), endDate.getDate());

    const formattedStartDate = startDate.toISOString().split("T")[0];
    const formattedEndDate = endDate.toISOString().split("T")[0];

    try {
      const data = await fetchEmpresasAtivasNovos({
        startDate: formattedStartDate,
        endDate: formattedEndDate,
      });

      const last12Months = generateLast12Months(endDate);

      const groupedData = data
        .filter((empresa: any) => {
          const cadastroDate = new Date(empresa.data_cadastro);
          const isActiveClient = isActive ? empresa.situacao === "A" : empresa.situacao === "I";
          return isActiveClient && cadastroDate >= startDate && cadastroDate <= endDate;
        })
        .reduce((acc: any, empresa: any) => {
          const cadastroDate = new Date(empresa.data_cadastro);
          const month =
            cadastroDate.toLocaleString("default", { month: "short" }).toLowerCase() +
            "/" +
            cadastroDate.getFullYear();
          if (!acc[month]) acc[month] = 0;
          acc[month] += 1;
          return acc;
        }, {});

      const chartArray = last12Months.map((month) => ({
        month,
        value: groupedData[month] || 0,
      }));

      setChartData(data);
    } catch (error) {
      console.error("Erro ao buscar dados:", error);
    }
  };

  useEffect(() => {
    processChartData();
  }, [selectedDateStart1, selectedDateEnd1, isActive]);

  return (
    <Card className="flex flex-col w-full h-[349px] p-2 bg-white rounded-md shadow-md">
      <CardHeader>
        <CardTitle>Evolução</CardTitle>
      </CardHeader>

      <CardContent className="p-0 flex-1">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="month" />
            <YAxis />
            <Tooltip />
            <Line
              type="monotone"
              dataKey="value"
              stroke="#8884d8"
              activeDot={{ r: 8 }}
            />
          </LineChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}