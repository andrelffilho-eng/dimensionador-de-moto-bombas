import { useEffect, useState, type FormEvent } from "react"
import { calcularDimensionamento } from "./api"
import { dadosIniciais } from "./data"
import type {
  AlterarDados,
  DadosDimensionamento,
  ResultadoDimensionamento,
} from "./types"

export function useDimensionamento() {
  const [dados, setDados] = useState<DadosDimensionamento>(dadosIniciais)
  const [resultado, setResultado] = useState<ResultadoDimensionamento | null>(
    null
  )
  const [erro, setErro] = useState("")
  const [carregando, setCarregando] = useState(false)

  useEffect(() => {
    if (!resultado) return
    const reduzirMovimento = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches
    document.getElementById("resultados")?.scrollIntoView({
      behavior: reduzirMovimento ? "instant" : "smooth",
      block: "start",
    })
  }, [resultado])

  const alterar: AlterarDados = (chave, valor) => {
    setDados((atual) => ({ ...atual, [chave]: valor }))
    setResultado(null)
    setErro("")
  }

  async function calcular(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault()
    if (dados.quantidade_conexoes > 0 && dados.tipos_conexoes.length === 0) {
      setErro("Selecione ao menos um tipo de conexão para calcular.")
      document.getElementById("conexao-0")?.focus()
      return
    }
    setCarregando(true)
    setErro("")
    try {
      setResultado(await calcularDimensionamento(dados))
    } catch (falha) {
      setErro(
        falha instanceof Error ? falha.message : "Não foi possível calcular."
      )
    } finally {
      setCarregando(false)
    }
  }

  return { dados, resultado, erro, carregando, alterar, calcular }
}
