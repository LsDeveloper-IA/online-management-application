
export const mainToEmpresas = async (
  { startDate, endDate }: { startDate: string | null; endDate: string | null }
) => {
  const urlsEmpresas = [
  `${process.env.NEXT_PUBLIC_API_URL_EXTERNA}/main/cliente`,
  `${process.env.NEXT_PUBLIC_API_URL_INTERNA}/main/cliente`,
];
  
    for (const url of urlsEmpresas) {
      try {
        const res = await fetch(url, {
          method: "POST",
          
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            api_token: `${process.env.NEXT_PUBLIC_API_TOKEN}`,
            start_date: startDate,
            end_date: endDate,
          }),
        });
        if (res.ok) {
          console.log(startDate, endDate);
          const data = await res.json();
          return data;
        }
      
      } catch (error) {
        console.error("Erro ao buscar dados da API:", error);
        continue; // Ignora o erro e tenta a próxima URL
      }
    }
    throw new Error("Falha ao obter dados.");
}