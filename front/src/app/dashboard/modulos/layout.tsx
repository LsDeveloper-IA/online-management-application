"use client";
import { menuItems } from "@/config/menuData";
import { headerItems } from "@/config/headerData";
import { usePathname } from "next/navigation";
import SidebarModules from "./components/sidebar";
import HeaderModules from "./components/header";
import FooterModules from "./components/footer";
import { useState } from "react";
import React from "react";

type ModuleType = keyof typeof menuItems & keyof typeof headerItems;

export default function LayoutModules({ children }: { children: React.ReactNode }) {
  const pathname = usePathname(); // Obtém a URL atual
  const segments = pathname.split("/").filter(Boolean); // Divide a URL em segmentos
  const [activeMenu, setActiveMenu] = useState<string | null>(null); 

  // Tenta encontrar um nome de módulo que seja válido nos menus e headers
  const modulo = segments.find(segment => menuItems[segment] && headerItems[segment]) as ModuleType | undefined;

  const handleMenuSelect = (submenu: string) => {
    setActiveMenu(submenu);  // Atualiza o submenu ativo
    console.log("Menu Ativo:", submenu);  // A lógica permanece, mas sem redirecionar
  };

  if (!modulo) {
    return <div>Erro: Módulo não encontrado</div>;
  }

  return (
    <div className="h-screen flex w-full">
      {/* Sidebar dinâmica baseada no módulo encontrado na URL */}
      <SidebarModules menu={menuItems[modulo]} onMenuSelect={handleMenuSelect}/>

      <div className="min-h-screen flex flex-col bg-cinza-muito-claro w-full max-w-full lg:w-[1655px]">
        {/* Header dinâmico baseado no módulo encontrado */}
        <HeaderModules module={modulo} />
        
        {/* Passa o activeMenu para os filhos */}
        <main className="flex-1 justify-center items-center">
          {React.cloneElement(children as React.ReactElement, { activeMenu })}
        </main>
        
        <FooterModules />
      </div>
    </div>
  );
}