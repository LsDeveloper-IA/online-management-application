"use client"

import { TrendingUp } from "lucide-react"
import { LabelList, Pie, PieChart, Cell, Tooltip } from "recharts"

import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"

import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart"
import { useEffect, useState } from "react"
import Image from "next/image";


interface Empresa {
  codigo_empresa: number
  nome_empresa: string
  cnpj: string
  regime_tributario: string
  escritorios: { codigo_escritorio: number; nome_escritorio: string }[]
  situacao: string
  data_cadastro: string
}

export default function PieChartComponent({
  selectedEscritorio,
  clientes,
  isSitacao,
  onClick,
}: {
  selectedEscritorio: number | null
  clientes: Empresa[]
  isSitacao: string
  onClick?: () => void
}) {
  const [chartData, setChartData] = useState<{ name: string; value: number }[]>(
    []
  )
  const [groupedDataCache, setGroupedDataCache] = useState<
    { name: string; value: number }[]
  >([])

  useEffect(() => {
    processChartData()
  }, [clientes, selectedEscritorio, isSitacao])

  const processChartData = () => {
    if (!clientes?.length) return

    const filteredEmpresas = clientes.filter((empresa) => {
      if (selectedEscritorio) {
        return empresa.escritorios?.some(
          (e) => e.codigo_escritorio === selectedEscritorio
        )
      }

      if (isSitacao === "Ativo" && empresa.situacao !== "A") return false
      if (isSitacao === "Inativo" && empresa.situacao !== "I") return false
      if (isSitacao === "Novo") {
        const now = new Date()
        const created = new Date(empresa.data_cadastro)
        return (
          created.getMonth() === now.getMonth() &&
          created.getFullYear() === now.getFullYear()
        )
      }

      return true
    })

    const grouped = filteredEmpresas.reduce((acc, curr) => {
      const regime = curr.regime_tributario || "Sem Regime"
      acc[regime] = (acc[regime] || 0) + 1
      return acc
    }, {} as Record<string, number>)

    const chartArray = Object.entries(grouped)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value)

    if (JSON.stringify(chartArray) !== JSON.stringify(groupedDataCache)) {
      setGroupedDataCache(chartArray)
      setChartData(chartArray)
    }
  }

  const generateColors = (n: number) => {
    const vibrantPalette = [
      "#FF6384", // pink
      "#36A2EB", // blue
      "#FFCE56", // yellow
      "#4BC0C0", // teal
      "#9966FF", // purple
      "#FF9F40", // orange
      "#00A5A8", // cyan
      "#F7464A", // red
      "#46BFBD", // green-blue
      "#FDB45C", // gold
      "#949FB1", // gray
      "#4D5360", // dark gray
    ]
    return Array.from({ length: n }, (_, i) => vibrantPalette[i % vibrantPalette.length])
  }

  const colors = generateColors(chartData.length)

  return (
    <Card className="flex flex-col w-full h-full rounded-sm overflow-auto">
      <CardHeader className="p-0 pr-1 flex flex-row items-start justify-between">
        <CardTitle className="p-6 pb-0">
          Empresas por Regime Tributário
        </CardTitle>
        <div onClick={onClick} className="cursor-pointer">
          <Image src="/assets/icons/Vector 1275.svg" width={10} height={13.33} alt="seta"/>
        </div>
      </CardHeader>

      <CardContent className="flex-1 pb-0">
        <div className="flex items-center justify-between w-full">
          {/* Gráfico */}
          <ChartContainer
            className="w-[60%] aspect-square max-h-[280px] [&_.recharts-text]:fill-background"
            config={{}} // não usamos chartConfig aqui
          >
            <PieChart>
              <Tooltip
                content={
                  <ChartTooltipContent nameKey="name" hideLabel={false} />
                }
              />
              <Pie
                data={chartData}
                dataKey="value"
                nameKey="name"
                outerRadius={100}
                label={({ name, value }) => `${name}: ${value}`}
                labelLine={false}
              >
                {chartData.map((entry, i) => (
                  <Cell key={i} fill={colors[i]} />
                ))}
                <LabelList position="inside" />
              </Pie>
            </PieChart>
          </ChartContainer>

          {/* Legenda ao lado */}
          <div className="w-[35%] flex flex-col gap-2 px-4">
            {chartData.map((entry, index) => (
              <div key={index} className="flex items-center gap-2">
                <span
                  className="w-3 h-3 rounded-full"
                  style={{ backgroundColor: colors[index] }}
                ></span>
                <span className="text-sm text-gray-700">{entry.name}</span>
              </div>
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  )
}