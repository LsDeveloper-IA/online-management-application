"use client";

import React, { useEffect, useState } from "react";
import ReactFlow, {
  Background,
  Controls,
  MiniMap,
  Node,
  Edge,
} from "reactflow";
import "reactflow/dist/style.css";
import LoadingSpinner from "@/src/app/components/loading-spinner";


interface OrganogramaFlowProps {
  codiEmp: number | null;
}

export default function OrganogramaFlow({ codiEmp }: OrganogramaFlowProps) {
  const [nodes, setNodes] = useState<Node[]>([]);
  const [edges, setEdges] = useState<Edge[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchOrganograma() {
      try {
        const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL_INTERNA}/empresa/socios`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            api_token: `${process.env.NEXT_PUBLIC_API_TOKEN}`,
            codi_emp: codiEmp,
          }),
        });
        const data = await res.json();
        const { nodes: n, edges: e } = transformarApiParaFlow(data);
        setNodes(n);
        setEdges(e);
        setLoading(false);
      } catch (err) {
        console.error("Erro ao buscar dados da API do organograma:", err);
        setLoading(false);
      }
    }

    if (codiEmp) fetchOrganograma();
  }, [codiEmp]);

  if (loading) {
    return (
      <div className="flex justify-center items-center py-6 h-[600px] bg-gray-100 rounded-md p-4">
        <LoadingSpinner />
      </div>
    );
  }

  return (
    <div className="w-full h-[600px] bg-gray-100 rounded-md p-4">
      <ReactFlow
        nodes={nodes}
        edges={edges}
        fitView
        nodesDraggable={false}
        nodesConnectable={false}
        elementsSelectable={false}
      >
        {/* <MiniMap /> */}
        <Controls />
        <Background gap={16} />
      </ReactFlow>
    </div>
  );
}

function transformarApiParaFlow(apiData: any) {
  const nodes: Node[] = [];
  const edges: Edge[] = [];

  const rootId = "empresa-" + apiData.codi_emp;

  // Empresa principal
  nodes.push({
    id: rootId,
    position: { x: 400, y: 0 },
    data: {
      label: (
        <div className="bg-white rounded shadow-md px-4 py-2 text-center max-w-[220px]">
          <p className="text-xs font-semibold text-gray-500">EMPRESA</p>
          <p className="font-bold text-sm leading-tight">{apiData.nome_emp}</p>
          <p className="text-xs mt-1">CNPJ: {apiData.cnpj}</p>
        </div>
      ),
    },
    type: "default",
  });

  // Sócios
  const totalSocios = apiData.socios.length;
  const dynamicGapX = totalSocios > 4 ? 280 : 250;
  const totalWidth = totalSocios * dynamicGapX;
  const startX = 400 - totalWidth / 2;

  apiData.socios.forEach((nomeSocio: string, i: number) => {
    const socioId = `socio-${i}`;
    const socioX = startX + i * dynamicGapX;

    nodes.push({
      id: socioId,
      position: { x: socioX, y: 180 },
      data: {
        label: (
          <div className="bg-white rounded shadow-md px-4 py-2 text-center max-w-[200px]">
            <p className="text-xs text-gray-500">SÓCIO</p>
            <p className="font-bold text-sm">{nomeSocio}</p>
          </div>
        ),
      },
      type: "default",
    });

    edges.push({
      id: `empresa-socio-${i}`,
      source: rootId,
      target: socioId,
      animated: true,
    });

    // Empresas dos sócios
    const socioDados = apiData.dados.find((d: any) => d.socio === nomeSocio);
    if (socioDados && socioDados.empresas.length > 0) {
      const subGapX = 180;
      const subTotalWidth = socioDados.empresas.length * subGapX;
      const subStartX = socioX - subTotalWidth / 2;

      socioDados.empresas.forEach((emp: any, j: number) => {
        const empresaId = `empresa-socio-${i}-${j}`;
        const empresaX = subStartX + j * subGapX;

        nodes.push({
          id: empresaId,
          position: { x: empresaX, y: 360 },
          data: {
            label: (
              <div className="bg-white rounded shadow-md px-4 py-2 text-center max-w-[220px]">
                <p className="text-xs font-semibold text-gray-500">EMPRESA</p>
                <p className="font-bold text-sm leading-tight">{emp.nome_emp}</p>
                <p className="text-xs mt-1">CNPJ: {emp.cnpj}</p>
              </div>
            ),
          },
          type: "default",
        });

        edges.push({
          id: `socio-empresa-${i}-${j}`,
          source: socioId,
          target: empresaId,
          animated: true,
        });
      });
    }
  });

  return { nodes, edges };
}