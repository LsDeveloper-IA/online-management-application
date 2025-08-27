export const fetchAniversarioSocios = async () => {
  const urls = [
    `${process.env.NEXT_PUBLIC_API_URL_EXTERNA}/empresa/aniversariantes`,
    `${process.env.NEXT_PUBLIC_API_URL_INTERNA}/empresa/aniversariantes`,
  ];

  // Tenta buscar os dados em ambas as URLs
  for (const url of urls) {
    try {
      const res = await fetch(url, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          api_token: `${process.env.NEXT_PUBLIC_API_TOKEN}`,
        }),
      });

      // Verifica se a resposta foi bem-sucedida
      if (res.ok) {
        const responseData = await res.json();
        return responseData;  // Retorna assim que os dados forem obtidos
      } else {
        console.error(`Erro na resposta da API para a URL ${url}: ${res.statusText}`);
      }
    } catch (err) {
      continue;  // Ignora o erro e tenta a próxima URL
    }
  }

  // Caso ambas as tentativas falhem, lança erro
  throw new Error("Falha ao obter dados.");
};