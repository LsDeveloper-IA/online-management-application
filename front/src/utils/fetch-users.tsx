// src/util/fetch-listar-empresas.ts
export const fetchUsuariosAtividas = async({ startDate, endDate } : { startDate: string, endDate : string}) => {
  const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL_EXTERNA}/usuarios/atividades`, {
    method: "POST", 
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      api_token: `${process.env.NEXT_PUBLIC_API_TOKEN}`,
      start_date: startDate, // Data de início
      end_date: endDate, // Data de fim
    }),
  });
  const data = await res.json();
  return data; // Retorna a lista de empresas
};