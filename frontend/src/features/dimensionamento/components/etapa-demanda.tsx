import { Checkbox } from "@/components/ui/checkbox"
import { Label } from "@/components/ui/label"
import { aplicacoes, rotulosAplicacoes } from "../data"
import type { AlterarDados, DadosDimensionamento } from "../types"
import { CampoNumero, CampoSelecao } from "./campos"

export function EtapaDemanda({
  dados,
  alterar,
}: {
  dados: DadosDimensionamento
  alterar: AlterarDados
}) {
  return (
    <div className="grid gap-x-4 gap-y-6 sm:grid-cols-2">
      <div className="sm:col-span-2">
        <CampoSelecao
          id="aplicacao"
          titulo="Aplicação"
          valor={dados.aplicacao}
          opcoes={aplicacoes}
          rotulos={rotulosAplicacoes}
          onChange={(valor) => alterar("aplicacao", valor)}
        />
      </div>
      <CampoNumero
        id="vazao_m3h"
        titulo="Vazão de projeto (m³/h)"
        valor={dados.vazao_m3h}
        min={0.1}
        max={500}
        step={0.1}
        onChange={(valor) => alterar("vazao_m3h", valor)}
      />
      <CampoNumero
        id="recalque_m"
        titulo="Altura de recalque (m)"
        valor={dados.recalque_m}
        min={0}
        max={500}
        step={0.5}
        onChange={(valor) => alterar("recalque_m", valor)}
      />
      <CampoNumero
        id="succao_m"
        titulo="Altura de sucção (m)"
        valor={dados.succao_m}
        min={0}
        max={20}
        step={0.5}
        disabled={dados.afogada}
        descricao={
          dados.afogada
            ? "Desconsiderada para bomba afogada."
            : "Do nível da água até a bomba."
        }
        onChange={(valor) => alterar("succao_m", valor)}
      />
      <div className="flex items-center gap-3 self-start sm:pt-8">
        <Checkbox
          id="afogada"
          checked={dados.afogada}
          onCheckedChange={(valor) => alterar("afogada", valor === true)}
        />
        <Label
          htmlFor="afogada"
          className="cursor-pointer text-sm leading-snug"
        >
          Bomba afogada (sucção positiva)
        </Label>
      </div>
      <div className="flex items-center gap-3 sm:col-span-2">
        <Checkbox
          id="alternativas"
          checked={dados.incluir_outras_aplicacoes}
          onCheckedChange={(valor) =>
            alterar("incluir_outras_aplicacoes", valor === true)
          }
        />
        <Label
          htmlFor="alternativas"
          className="cursor-pointer text-sm leading-snug"
        >
          Incluir modelos de outras aplicações na comparação
        </Label>
      </div>
    </div>
  )
}
