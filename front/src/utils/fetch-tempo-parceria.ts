export const fetchTempoParceria = async () => {
  const urlsEmpresas = [
    `${process.env.NEXT_PUBLIC_API_URL_EXTERNA}/empresa/cadastro`,
    `${process.env.NEXT_PUBLIC_API_URL_INTERNA}/empresa/cadastro`,
  ]
  
    for (const url of urlsEmpresas) {
      try {
        const res = await fetch(url, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            api_token: `${process.env.NEXT_PUBLIC_API_TOKEN}`
          }),
        });
        if (res.ok) {
          const data = await res.json();
          const empresas = data
          return empresas;
        }
      
      } catch (error) {
        continue; // Ignora o erro e tenta a próxima URL
      }
    }
    throw new Error("Falha ao obter dados.");
}