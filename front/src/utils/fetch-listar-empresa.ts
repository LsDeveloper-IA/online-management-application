export const fetchEmpresas = async () => {
  const urls = [
    `${process.env.NEXT_PUBLIC_API_URL_EXTERNA}/empresa/listar`, // URL externa
    `${process.env.NEXT_PUBLIC_API_URL_INTERNA}/empresa/listar`, // URL interna
  ];

  // Testa as URLs para ver qual está acessível (resposta 200)
  for (const url of urls) {
    try {
      // Teste de comunicação com a URL
      const testRes = await fetch(url, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          api_token: `${process.env.NEXT_PUBLIC_API_TOKEN}`,
        }),
      });

      if (testRes.ok) {
        // Se a resposta for 200 (sucesso), usa essa URL para buscar os dados
        const data = await fetch(url, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            api_token: `${process.env.NEXT_PUBLIC_API_TOKEN}`,
          }),
        });
        const responseData = await data.json();
        return responseData; // Retorna os dados da empresa
      }
    } catch (error) {
      // Se houver erro na requisição, tenta a próxima URL sem fazer nada
    }
  }

  // Se nenhuma URL foi bem-sucedida
  throw new Error("Todas as tentativas de requisição falharam.");
};