import { rotulosAplicacoes } from "../data"
import type { DadosDimensionamento } from "../types"

function Linha({ rotulo, valor }: { rotulo: string; valor: string }) {
  return (
    <div className="flex items-start justify-between gap-5 border-b py-3 text-sm">
      <dt className="text-muted-foreground">{rotulo}</dt>
      <dd className="max-w-[58%] text-right font-medium">{valor}</dd>
    </div>
  )
}

export function EtapaRevisao({ dados }: { dados: DadosDimensionamento }) {
  return (
    <div className="grid gap-8 sm:grid-cols-2">
      <section aria-labelledby="revisao-demanda">
        <h2 id="revisao-demanda" className="text-base font-semibold">
          Demanda
        </h2>
        <dl className="mt-2">
          <Linha
            rotulo="Aplicação"
            valor={rotulosAplicacoes[dados.aplicacao] ?? dados.aplicacao}
          />
          <Linha rotulo="Vazão" valor={`${dados.vazao_m3h} m³/h`} />
          <Linha rotulo="Recalque" valor={`${dados.recalque_m} m`} />
          <Linha
            rotulo="Sucção"
            valor={dados.afogada ? "Bomba afogada" : `${dados.succao_m} m`}
          />
        </dl>
      </section>
      <section aria-labelledby="revisao-tubulacao">
        <h2 id="revisao-tubulacao" className="text-base font-semibold">
          Tubulação
        </h2>
        <dl className="mt-2">
          <Linha rotulo="Comprimento" valor={`${dados.comprimento_m} m`} />
          <Linha rotulo="Diâmetro" valor={`${dados.diametro_mm} mm`} />
          <Linha rotulo="Material" valor={dados.material} />
          <Linha rotulo="Conexões" valor={String(dados.quantidade_conexoes)} />
          {dados.quantidade_conexoes > 0 && (
            <Linha rotulo="Tipos" valor={dados.tipos_conexoes.join(", ")} />
          )}
          <Linha
            rotulo="NPSH para alerta"
            valor={`${dados.npsh_limite_m} m.c.a.`}
          />
        </dl>
      </section>
      <div className="sm:col-span-2">
        <p className="text-sm font-medium">Modelos de outras aplicações</p>
        <p className="mt-1 text-sm text-muted-foreground">
          {dados.incluir_outras_aplicacoes
            ? "Incluídos na comparação."
            : "Apenas modelos da aplicação selecionada."}
        </p>
      </div>
    </div>
  )
}
