"use client";

import { usePathname } from "next/navigation";
import { headerItems } from "@/config/headerData"; // Importa os títulos
import Image from "next/image";

export default function HeaderModules({ module }: { module: keyof typeof headerItems }) {
  const pathname = usePathname(); // Obtém a URL atual
  const segments = pathname.split("/").filter(Boolean); // Divide a URL em partes

  // Encontra o primeiro segmento que tem um título definido
  const matchedSegment = segments.find(segment => headerItems[module]?.[segment]);

  // Verifica se encontrou um título válido
  const title = matchedSegment && headerItems[module][matchedSegment];

  return (
    <div className="flex flex-row justify-between items-center p-2 gap-0 h-16 bg-white border-gray border-solid border-b-[1px] box-border overflow-hidden shrink-0 ">
      <span className="h-8 flex items-center text-grafite text-[32px] leading-4 font-cairo font-bold text-left">
        {title}
      </span>
      <div className=" flex flex-row gap-2 justify-end w-[252px] h-[46px]">
        <Image className=" w-10 h-[46px] overflow-hidden" alt="" src="/assets/icons/Frame 33.svg" width={400} height={46}/>
        <Image className=" w-10 h-[46px] overflow-hidden" alt="" src="/assets/icons/Frame 34.svg" width={400} height={46}/>
        <Image className=" w-10 h-[46px] overflow-hidden" alt="" src="/assets/icons/Frame 35.svg" width={400} height={46}/>
        <Image className=" w-10 h-[46px] overflow-hidden" alt="" src="/assets/icons/Frame 36.svg" width={400} height={46} />
        
      </div>
    </div>
  );
}