export type DadosDimensionamento = {
  comprimento_m: number
  succao_m: number
  recalque_m: number
  vazao_m3h: number
  diametro_mm: number
  material: string
  aplicacao: string
  afogada: boolean
  quantidade_conexoes: number
  tipos_conexoes: string[]
  npsh_limite_m: number
  incluir_outras_aplicacoes: boolean
}

export type Modelo = {
  modelo: string
  linha: string
  potencia: string
  status: string
  prioridade: number
  alerta_npsh: boolean
  q_min: number
  q_max: number
  amt_min: number
  amt_max: number
}

export type ResultadoDimensionamento = {
  amt_mca: number
  perda_carga_mca: number
  velocidade_ms: number
  comprimento_equivalente_m: number
  altura_geometrica_m: number
  vazao_m3h: number
  modelos: Modelo[]
  alertas: string[]
}

export type AlterarDados = (
  chave: keyof DadosDimensionamento,
  valor: DadosDimensionamento[keyof DadosDimensionamento]
) => void
