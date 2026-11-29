import { useState, type FormEvent } from "react"
import { ArrowLeft, ArrowRight, LoaderCircle } from "lucide-react"
import { Button } from "@/components/ui/button"
import type { AlterarDados, DadosDimensionamento } from "../types"
import { EtapaDemanda } from "./etapa-demanda"
import { EtapaTubulacao } from "./etapa-tubulacao"
import { EtapaRevisao } from "./etapa-revisao"

type Props = {
  dados: DadosDimensionamento
  alterar: AlterarDados
  calcular: (evento: FormEvent<HTMLFormElement>) => void
  carregando: boolean
  erro: string
}

const etapas = [
  {
    nome: "Demanda",
    titulo: "Comece pela demanda de água.",
    descricao: "Informe a finalidade, a vazão e as alturas da instalação.",
  },
  {
    nome: "Tubulação",
    titulo: "Descreva a tubulação.",
    descricao: "Defina o percurso, o material e as conexões do sistema.",
  },
  {
    nome: "Revisão e cálculo",
    titulo: "Revise os dados do sistema.",
    descricao: "Confira os parâmetros antes de calcular a altura manométrica.",
  },
] as const

export function FormularioDimensionamento({
  dados,
  alterar,
  calcular,
  carregando,
  erro,
}: Props) {
  const [etapa, setEtapa] = useState(0)
  const [erroConexoes, setErroConexoes] = useState(false)
  const atual = etapas[etapa]

  function irPara(proxima: number) {
    setEtapa(proxima)
    window.requestAnimationFrame(() => {
      document.getElementById("titulo-etapa")?.focus()
      document
        .getElementById("inicio-formulario")
        ?.scrollIntoView({ block: "start", behavior: "instant" })
    })
  }

  function enviar(evento: FormEvent<HTMLFormElement>) {
    if (
      etapa === 1 &&
      dados.quantidade_conexoes > 0 &&
      dados.tipos_conexoes.length === 0
    ) {
      evento.preventDefault()
      setErroConexoes(true)
      document.getElementById("conexao-0")?.focus()
      return
    }
    if (etapa < 2) {
      evento.preventDefault()
      irPara(etapa + 1)
      return
    }
    calcular(evento)
  }

  return (
    <div id="inicio-formulario" className="scroll-mt-5">
      <div className="pt-10 sm:pt-14">
        <p className="text-sm font-medium text-muted-foreground">
          Etapa {etapa + 1} de 3
        </p>
        <h1
          id="titulo-etapa"
          tabIndex={-1}
          className="mt-3 text-[clamp(1.75rem,4vw,2.25rem)] leading-[1.15] font-semibold tracking-tight outline-none"
        >
          {atual.titulo}
        </h1>
        <p className="mt-3 max-w-xl text-base leading-relaxed text-muted-foreground">
          {atual.descricao}
        </p>
      </div>

      <nav
        aria-label="Etapas do dimensionamento"
        className="mt-9 grid grid-cols-3 gap-2 sm:mt-10"
      >
        {etapas.map((item, indice) => (
          <div
            key={item.nome}
            aria-current={indice === etapa ? "step" : undefined}
          >
            <div
              aria-hidden="true"
              className={`h-1 rounded-full motion-safe:transition-colors motion-safe:duration-200 ${indice <= etapa ? "bg-primary" : "bg-progress-track"}`}
            />
            <p
              className={`mt-2 text-xs leading-snug sm:text-sm ${indice === etapa ? "font-medium text-foreground" : "text-muted-foreground"}`}
            >
              {item.nome}
            </p>
          </div>
        ))}
      </nav>

      <form onSubmit={enviar} className="mt-9 sm:mt-10">
        <div key={etapa} className="step-content">
          {etapa === 0 && <EtapaDemanda dados={dados} alterar={alterar} />}
          {etapa === 1 && (
            <EtapaTubulacao
              dados={dados}
              alterar={alterar}
              erroConexoes={erroConexoes}
              limparErroConexoes={() => setErroConexoes(false)}
            />
          )}
          {etapa === 2 && <EtapaRevisao dados={dados} />}
        </div>

        <div className="mt-12 flex items-center justify-between gap-4 border-t pt-7 sm:mt-14">
          {etapa > 0 ? (
            <Button
              type="button"
              variant="ghost"
              onClick={() => irPara(etapa - 1)}
              className="h-12 rounded-full px-3 text-sm"
            >
              <ArrowLeft aria-hidden="true" className="size-4" /> Voltar
            </Button>
          ) : (
            <span />
          )}
          <Button
            type="submit"
            disabled={carregando}
            className="h-12 min-w-36 rounded-full px-6 text-sm font-medium shadow-none"
          >
            {carregando ? (
              <LoaderCircle
                aria-hidden="true"
                className="size-4 motion-safe:animate-spin"
              />
            ) : null}
            {carregando
              ? "Calculando…"
              : etapa === 2
                ? "Calcular AMT"
                : "Continuar"}
            {!carregando && (
              <ArrowRight aria-hidden="true" className="size-4" />
            )}
          </Button>
        </div>
        {erro && (
          <p role="alert" className="mt-5 text-sm text-destructive">
            {erro}
          </p>
        )}
        {etapa === 2 && (
          <p className="mt-6 text-xs leading-relaxed text-muted-foreground">
            Seleção preliminar. Confirme o modelo nas curvas do fabricante.
          </p>
        )}
      </form>
    </div>
  )
}
