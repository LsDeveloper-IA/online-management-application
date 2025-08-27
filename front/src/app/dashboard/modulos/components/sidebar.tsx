"use client";
import { useState, useEffect } from "react";
import { usePathname, useRouter } from "next/navigation"; // Usando useRouter para navegação sem recarregar
import Image from "next/image";
import Link from "next/link"; // Importando o componente Link do Next.js

export default function SidebarModules({
  menu,
  onMenuSelect,
}: {
  menu: any[];
  onMenuSelect: (submenu: string) => void;
}) {
  const [openSections, setOpenSections] = useState<{ [key: string]: boolean }>({});
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const pathname = usePathname(); // Obtém a URL atual
  const router = useRouter(); // Usado para navegação programática sem recarregar

  // **Abre automaticamente o primeiro submenu ao entrar no módulo**
  useEffect(() => {
    const newOpenSections: { [key: string]: boolean } = {};
    menu.forEach((item) => {
      if (item.children) {
        const firstChildPath = item.children[0]?.path;
        if (pathname === firstChildPath || pathname.startsWith(item.path)) {
          newOpenSections[item.label] = true;
        }
      }
    });
    setOpenSections(newOpenSections);
  }, [pathname, menu]);

  const toggleSection = (label: string) => {
    setOpenSections((prev) => ({
      ...prev,
      [label]: !prev[label],
    }));
  };

  const handleSubmenuClick = (submenu: string) => {
    // Atualiza o submenu ativo sem redirecionar para uma nova página
    onMenuSelect(submenu); // Atualiza o estado do menu
  };

  return (
    <>
      {/* Botão para abrir/fechar a sidebar no mobile */}
      <button
        className="lg:hidden fixed top-4 left-4 z-50 bg-gray-800 text-white p-3 rounded-md"
        onClick={() => setIsSidebarOpen(!isSidebarOpen)}
      >
        ☰
      </button>

      {/* Sidebar */}
      <aside
        className={`fixed lg:relative z-40 w-[255px] h-full flex flex-col gap-2 px-2 py-4 bg-grafite transition-transform duration-300 ${
          isSidebarOpen ? "translate-x-0" : "-translate-x-full"
        } lg:translate-x-0`}
      >
        {/* Logo */}
        <div className="w-full flex justify-center mb-4">
          <Image src="/assets/logos/Group.svg" alt="Logo" width={239} height={83} />
        </div>

        {/* Menu */}
        <nav className="w-[239px] flex flex-col gap-2">
          {menu.map((item, index) => {
            const isParentActive = openSections[item.label]; // O menu principal está aberto?

            return (
              <div key={index}>
                {item.children ? (
                  <>
                    {/* Botão de menu principal - agora com Link para redirecionamento */}
                    <Link href={item.path}>  {/* Usando Link para navegação principal */}
                      <button
                        className={`w-full flex items-center p-2 rounded transition ${
                          pathname.startsWith(item.path) ? "bg-branco-gelo text-cinza-medio" : "bg-grafite text-white"
                        }`}
                        onClick={() => toggleSection(item.label)}
                      >
                        {item.icon && (
                          <Image
                            className={`mr-2 ${
                              pathname.startsWith(item.path) ? "text-cinza-medio" : "text-white"
                            }`}
                            src={item.icon}
                            alt={item.label}
                            width={20}
                            height={20}
                          />
                        )}
                        <span className="text-sm font-cairo">{item.label}</span>
                        <span className="ml-auto px-2">
                          {openSections[item.label] ? (
                            <Image src="/assets/icons/Frame 31.svg" alt="Seta para cima" width={20} height={20} />
                          ) : (
                            <Image src="/assets/icons/Frame 30.svg" alt="Seta para baixo" width={20} height={20} />
                          )}
                        </span>
                      </button>
                    </Link>

                    {/* Submenus */}
                    {openSections[item.label] && (
                      <div className="ml-4">
                        {item.children.map((sub, subIndex) => {
                          const isSubActive = pathname === sub.path;
                          return (
                            <button
                              key={subIndex}
                              onClick={() => handleSubmenuClick(sub.label, sub.path)} // Navegação programática
                              className={`block p-2 rounded transition ${
                                isSubActive
                                  ? "font-bold text-sm text-white" // Destaca o submenu ativo em negrito
                                  : "font-normal text-sm text-gray-300 hover:text-white hover:bg-gray-700"
                              }`}
                            >
                              {sub.icon && (
                                <Image className="mr-2" src={sub.icon} alt={sub.label} width={20} height={20} />
                              )}
                              {sub.label}
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </>
                ) : (
                  // Menu sem submenu
                  <button
                    onClick={() => handleSubmenuClick(item.label, item.path)} // Navegação programática para o menu principal
                    className="flex items-center w-full p-2 rounded transition text-white hover:text-white hover:bg-gray-700 font-normal"
                  >
                    {item.icon && (
                      <Image
                        className={`mr-2 ${
                          pathname === item.path ? "text-cinza-medio" : "text-white"
                        }`}
                        src={item.icon}
                        alt={item.label}
                        width={20}
                        height={20}
                      />
                    )}
                    <span className="text-sm font-cairo">{item.label}</span>
                  </button>
                )}
              </div>
            );
          })}
        </nav>
      </aside>
    </>
  );
}