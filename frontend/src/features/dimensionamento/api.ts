import type { DadosDimensionamento, ResultadoDimensionamento } from "./types"

export async function calcularDimensionamento(
  dados: DadosDimensionamento
): Promise<ResultadoDimensionamento> {
  let resposta: Response
  try {
    resposta = await fetch("/api/calcular", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(dados),
    })
  } catch {
    throw new Error(
      "Não foi possível acessar o cálculo. Verifique sua conexão e tente novamente."
    )
  }

  if (!resposta.ok) {
    const detalhe = await resposta.json().catch(() => null)
    throw new Error(
      typeof detalhe?.detail === "string"
        ? detalhe.detail
        : `Erro ${resposta.status} ao calcular`
    )
  }

  return (await resposta.json()) as ResultadoDimensionamento
}
