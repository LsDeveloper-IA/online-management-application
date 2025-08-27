// config/menuData.ts
export const menuItems = {
  dashboard: [
    { label: "Análise de Carteira", icon: "👤", path: "/dashboard/carteira" }, // Mantém a página principal
    {
      label: "Ativos",
      path: "/dashboard/ativos", // Direciona diretamente para Ativos
    },
    {
      label: "Análises",
      path: "/dashboard/analise", // Direciona diretamente para Análises
    },
  ],
  gestao: [
    {
      label: "Análise de Carteira",
      icon: "/assets/icons/Frame Carteira.svg",
      path: "/dashboard/modulos/gestao/analise-carteira", // Menú principal
      children: [
        // { label: "Ativos", path: "ativos" }, // Não será mais uma URL completa
        // { label: "Novos", path: "novos" },
        // { label: "Inativos", path: "inativos" },
        // { label: "Total", path: "total" },
      ],
    },
    // {
    //   label: "Análise de Usuários",
    //   icon: "/assets/icons/Frame 28.svg",
    //   path: "/modulos/gestao/analise-usuario",
    //   children: [
    //     { label: "Totais", path: "totais" },
    //     { label: "Manuais", path: "manuais" },
    //     { label: "Importados", path: "importados" },
    //     { label: "Módulos", path: "modulos" },
    //     { label: "Tempo Ativo", path: "tempoAtivo" },
    //   ]
    // },
    {
      label: "Análise de Clientes",
      icon: "/assets/icons/Frame Clientes.svg",
      path: "/dashboard/modulos/gestao/analise-cliente",
      children: [
        // { label: "Ativos", path: "ativos" }, // Não será mais uma URL completa
        // { label: "Novos", path: "novos" },
        // { label: "Inativos", path: "inativos" },
        // { label: "Total", path: "total" },
      ]
    },
    // {
    //   label: "Análise de Escritório",
    //   icon: "/assets/icons/Frame Escritorio.svg",
    //   path: "/modulos/gestao/analise-escritorio",
    //   children: []
    // },
  ],
};