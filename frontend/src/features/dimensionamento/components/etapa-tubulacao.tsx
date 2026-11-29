import { Checkbox } from "@/components/ui/checkbox"
import { Label } from "@/components/ui/label"
import { conexoes, diametros, materiais } from "../data"
import type { AlterarDados, DadosDimensionamento } from "../types"
import { CampoNumero, CampoSelecao } from "./campos"

type Props = {
  dados: DadosDimensionamento
  alterar: AlterarDados
  erroConexoes: boolean
  limparErroConexoes: () => void
}

export function EtapaTubulacao({
  dados,
  alterar,
  erroConexoes,
  limparErroConexoes,
}: Props) {
  function alternarConexao(tipo: string, marcada: boolean) {
    alterar(
      "tipos_conexoes",
      marcada
        ? [...dados.tipos_conexoes, tipo]
        : dados.tipos_conexoes.filter((atual) => atual !== tipo)
    )
    limparErroConexoes()
  }

  return (
    <div className="grid gap-x-4 gap-y-6 sm:grid-cols-2">
      <CampoNumero
        id="comprimento_m"
        titulo="Comprimento da tubulação (m)"
        valor={dados.comprimento_m}
        min={0}
        max={5000}
        descricao="Comprimento linear, sem as conexões."
        onChange={(valor) => alterar("comprimento_m", valor)}
      />
      <CampoSelecao
        id="diametro_mm"
        titulo="Diâmetro nominal (mm)"
        valor={String(dados.diametro_mm)}
        opcoes={diametros}
        onChange={(valor) => alterar("diametro_mm", Number(valor))}
      />
      <div className="sm:col-span-2">
        <CampoSelecao
          id="material"
          titulo="Material"
          valor={dados.material}
          opcoes={materiais}
          onChange={(valor) => alterar("material", valor)}
        />
      </div>
      <CampoNumero
        id="quantidade_conexoes"
        titulo="Número total de conexões"
        valor={dados.quantidade_conexoes}
        min={0}
        max={200}
        onChange={(valor) => alterar("quantidade_conexoes", valor)}
      />
      <CampoNumero
        id="npsh_limite_m"
        titulo="Limite de NPSH para alerta (m.c.a.)"
        valor={dados.npsh_limite_m}
        min={0}
        max={15}
        step={0.1}
        descricao="Usado somente para alertas; o NPSH disponível não é calculado."
        onChange={(valor) => alterar("npsh_limite_m", valor)}
      />

      <fieldset
        className="min-w-0 sm:col-span-2"
        aria-describedby={erroConexoes ? "conexoes-erro" : "conexoes-ajuda"}
      >
        <legend className="text-sm font-medium text-muted-foreground">
          Tipos de conexão presentes
        </legend>
        <p
          id="conexoes-ajuda"
          className="mt-1 text-xs leading-relaxed text-muted-foreground"
        >
          Se houver tipos diferentes, usamos a média dos comprimentos
          equivalentes.
        </p>
        <div className="mt-4 grid gap-x-5 gap-y-2 sm:grid-cols-2">
          {conexoes.map((tipo, indice) => (
            <div key={tipo} className="flex min-h-10 items-center gap-3">
              <Checkbox
                id={`conexao-${indice}`}
                checked={dados.tipos_conexoes.includes(tipo)}
                onCheckedChange={(valor) =>
                  alternarConexao(tipo, valor === true)
                }
                aria-invalid={erroConexoes}
                aria-describedby={erroConexoes ? "conexoes-erro" : undefined}
              />
              <Label
                htmlFor={`conexao-${indice}`}
                className="cursor-pointer text-sm leading-snug"
              >
                {tipo}
              </Label>
            </div>
          ))}
        </div>
        {erroConexoes && (
          <p
            id="conexoes-erro"
            role="alert"
            className="mt-3 text-sm text-destructive"
          >
            Selecione ao menos um tipo de conexão para continuar.
          </p>
        )}
      </fieldset>
    </div>
  )
}
