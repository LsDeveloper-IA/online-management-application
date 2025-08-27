"use client"
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  LabelList,
  XAxis,
  YAxis,
} from "recharts";

import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";

import { useState, useEffect } from "react";
import Image from "next/image";


interface Empresa {
  codigo_empresa: number
  nome_empresa: string
  cnpj: string
  ramo_atividade: string
  escritorios: { codigo_escritorio: number; nome_escritorio: string }[]
}

export default function BarChartEmpresas({
  selectedEscritorio,
  clientes,
  onClick,
}: {
  selectedEscritorio: number | null
  clientes: Empresa[]
  onClick?: () => void
  
}) {
  const [chartData, setChartData] = useState<
    { ramo: string; label: string; empresas: number }[]
  >([])

  const abbreviateName = (name: string, maxLength: number = 20) =>
    name.length > maxLength ? name.slice(0, maxLength) + "..." : name

  const processChartData = () => {
    const filtered = clientes.filter((empresa) =>
      selectedEscritorio
        ? empresa.escritorios?.some(
            (e) => e.codigo_escritorio === selectedEscritorio
          )
        : true
    )

    const grouped = filtered.reduce((acc, curr) => {
      const ramo = curr.ramo_atividade || "Sem Ramo"
      acc[ramo] = (acc[ramo] || 0) + 1
      return acc
    }, {} as Record<string, number>)

    const chartArray = Object.entries(grouped).map(([ramo, empresas]) => ({
      ramo,
      label: ramo,
      empresas,
    }))

    const sorted = chartArray.sort((a, b) => b.empresas - a.empresas)
    setChartData(sorted)
  }

  useEffect(() => {
    if (clientes.length > 0) {
      processChartData()
    }
  }, [clientes, selectedEscritorio])

  const chartConfig = {
    empresas: {
      label: "Empresas",
      color: "hsl(var(--chart-1))",
    },
    ramo: {
      color: "hsl(var(--background))",
    },
  }

  return (
    <Card className="w-full h-full rounded-sm overflow-auto">
      <CardHeader className="p-0 pr-1 flex flex-row items-start justify-between">
        <CardTitle className="p-6">Empresas por Ramo de Atividade</CardTitle>
        <div onClick={onClick} className="cursor-pointer">
          <Image src="/assets/icons/Vector 1275.svg" width={10} height={13.33} alt="seta"/>
        </div>
      </CardHeader>

      <CardContent>
        <ChartContainer config={chartConfig}>
          <BarChart
            layout="vertical"
            data={chartData}
            margin={{ right: 32 }}
          >
            <CartesianGrid horizontal={false} />
            <YAxis
              dataKey="label"
              type="category"
              tickLine={false}
              tickMargin={10}
              axisLine={false}
              width={180}
              tickFormatter={(name) => name}
              interval={0}
            />
            <XAxis dataKey="empresas" type="number" hide />
            <ChartTooltip
              cursor={false}
              content={<ChartTooltipContent nameKey="ramo" indicator="line" />}
            />
            <Bar
              dataKey="empresas"
              layout="vertical"
              fill="hsl(210, 70%, 60%)"
              radius={4}
            >
              <LabelList
                dataKey="empresas"
                position="right"
                offset={8}
                className="fill-foreground"
                fontSize={12}
                formatter={(value: number) => `${value}`}
              />
            </Bar>
          </BarChart>
        </ChartContainer>
      </CardContent>
    </Card>
  )
}