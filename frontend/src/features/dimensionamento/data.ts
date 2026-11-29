import type { DadosDimensionamento } from "./types"

export const materiais = [
  "PVC / Polietileno (C = 140)",
  "Aço Galvanizado / Ferro Fundido (C = 120)",
]

export const aplicacoes = [
  "Abastecimento Residencial / Predial (Água Limpa)",
  "Pressurização de Rede / Chuveiros",
  "Irrigação / Agricultura",
  "Recalque de Água Quente / Aquecimento Solar",
  "Piscinas / Filtração",
  "Esgoto / Água com Sólidos em Suspensão",
  "Prevenção e Combate a Incêndio",
  "Uso Industrial / Água Bruta",
]

export const rotulosAplicacoes: Record<string, string> = {
  "Abastecimento Residencial / Predial (Água Limpa)":
    "Abastecimento residencial / predial",
  "Pressurização de Rede / Chuveiros": "Pressurização de rede",
  "Irrigação / Agricultura": "Irrigação / agricultura",
  "Recalque de Água Quente / Aquecimento Solar":
    "Água quente / aquecimento solar",
  "Piscinas / Filtração": "Piscinas / filtração",
  "Esgoto / Água com Sólidos em Suspensão": "Esgoto / sólidos em suspensão",
  "Prevenção e Combate a Incêndio": "Combate a incêndio",
  "Uso Industrial / Água Bruta": "Uso industrial / água bruta",
}

export const conexoes = [
  "Joelho 90° (Raio Curto)",
  "Joelho 45°",
  "Curva 90° (Raio Longo)",
  "Curva 45°",
  "Tê (Passagem Direta)",
  "Tê (Saída Lateral)",
]

export const diametros = ["25", "32", "40", "50", "63", "75"]

export const dadosIniciais: DadosDimensionamento = {
  comprimento_m: 20,
  succao_m: 2,
  recalque_m: 8,
  vazao_m3h: 3,
  diametro_mm: 40,
  material: materiais[0],
  aplicacao: aplicacoes[0],
  afogada: false,
  quantidade_conexoes: 4,
  tipos_conexoes: [conexoes[0]],
  npsh_limite_m: 3,
  incluir_outras_aplicacoes: false,
}
