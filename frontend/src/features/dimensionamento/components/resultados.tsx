import type { Modelo, ResultadoDimensionamento } from "../types"

const formatar = (valor: number, casas = 2) =>
  valor.toLocaleString("pt-BR", {
    minimumFractionDigits: casas,
    maximumFractionDigits: casas,
  })

function situacao(modelo: Modelo) {
  if (modelo.prioridade === 0) return "Faixa central"
  if (modelo.prioridade === 1) return "Dentro da faixa"
  if (modelo.prioridade === 2) return "Atendimento parcial"
  return "Fora da faixa"
}

function LinhaModelo({
  modelo,
  primeiro,
}: {
  modelo: Modelo
  primeiro: boolean
}) {
  return (
    <li className="grid grid-cols-2 gap-x-4 gap-y-3 border-t py-5 text-sm sm:grid-cols-[1.4fr_1fr_1fr] sm:items-start">
      <div className="col-span-2 min-w-0 sm:col-span-1 sm:row-span-2">
        <p className="leading-snug font-semibold">{modelo.modelo}</p>
        <p className="mt-1 text-muted-foreground">
          {modelo.linha} · {modelo.potencia}
        </p>
        {primeiro && (
          <p className="mt-1 text-xs text-muted-foreground">
            Mais próximo do ponto informado
          </p>
        )}
      </div>
      <div className="tabular-nums">
        <span className="mb-1 block text-xs text-muted-foreground">Vazão</span>
        {formatar(modelo.q_min, 1)}–{formatar(modelo.q_max, 1)} m³/h
      </div>
      <div className="tabular-nums">
        <span className="mb-1 block text-xs text-muted-foreground">AMT</span>
        {formatar(modelo.amt_min, 1)}–{formatar(modelo.amt_max, 1)} m.c.a.
      </div>
      <div className="col-span-2 sm:col-span-2 sm:col-start-2">
        <p
          className={
            modelo.prioridade <= 1
              ? "font-medium text-primary"
              : "text-muted-foreground"
          }
        >
          {situacao(modelo)}
        </p>
        {modelo.alerta_npsh && (
          <p className="mt-1 text-warning-foreground">Verificar NPSH</p>
        )}
      </div>
    </li>
  )
}

export function Resultados({
  resultado,
}: {
  resultado: ResultadoDimensionamento
}) {
  const algumAtende = resultado.modelos.some((modelo) => modelo.prioridade <= 1)

  return (
    <section
      id="resultados"
      aria-labelledby="titulo-resultados"
      className="mt-16 scroll-mt-6 border-t pt-10 sm:mt-20"
    >
      <div className="mb-8">
        <h2
          id="titulo-resultados"
          className="text-2xl font-semibold tracking-tight sm:text-3xl"
        >
          Resultado do cálculo
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Para vazão de {formatar(resultado.vazao_m3h)} m³/h.
        </p>
      </div>

      <div className="grid gap-8 sm:grid-cols-[minmax(0,1fr)_minmax(0,1.25fr)] sm:items-center">
        <div>
          <p className="text-sm font-medium text-muted-foreground">
            Altura manométrica total
          </p>
          <p className="mt-2 text-5xl font-semibold tracking-tight text-foreground tabular-nums sm:text-6xl">
            {formatar(resultado.amt_mca)}{" "}
            <span className="text-lg font-medium text-muted-foreground">
              m.c.a.
            </span>
          </p>
        </div>
        <dl className="grid grid-cols-2 gap-x-5 gap-y-5 border-t pt-6 text-sm sm:border-s sm:border-t-0 sm:ps-8 sm:pt-0">
          <div>
            <dt className="text-muted-foreground">Desnível geométrico</dt>
            <dd className="mt-1 font-medium tabular-nums">
              {formatar(resultado.altura_geometrica_m)} m
            </dd>
          </div>
          <div>
            <dt className="text-muted-foreground">Perda de carga</dt>
            <dd className="mt-1 font-medium tabular-nums">
              {formatar(resultado.perda_carga_mca)} m.c.a.
            </dd>
          </div>
          <div>
            <dt className="text-muted-foreground">Velocidade</dt>
            <dd className="mt-1 font-medium tabular-nums">
              {formatar(resultado.velocidade_ms)} m/s
            </dd>
          </div>
          <div>
            <dt className="text-muted-foreground">Conexões equivalentes</dt>
            <dd className="mt-1 font-medium tabular-nums">
              {formatar(resultado.comprimento_equivalente_m)} m
            </dd>
          </div>
        </dl>
      </div>

      {resultado.alertas.length > 0 && (
        <div className="mt-5 border-s-2 border-warning-border ps-4">
          <h3 className="text-sm font-semibold text-warning-foreground">
            Verificações necessárias
          </h3>
          <ul className="mt-1 list-disc space-y-1 ps-4 text-sm leading-relaxed text-muted-foreground">
            {resultado.alertas.map((alerta) => (
              <li key={alerta}>{alerta}</li>
            ))}
          </ul>
        </div>
      )}

      <div className="mt-12 border-t pt-7">
        <div className="pb-6">
          <h3 className="text-lg font-semibold">Modelos para comparação</h3>
          <p className="mt-1 max-w-2xl text-sm leading-relaxed text-muted-foreground">
            Faixas ilustrativas ordenadas pela proximidade do ponto calculado. A
            escolha final depende da curva do fabricante.
          </p>
          {resultado.modelos.length > 0 && !algumAtende && (
            <p className="mt-3 text-sm font-medium text-warning-foreground">
              Nenhum modelo atende simultaneamente à vazão e à AMT. Revise os
              parâmetros ou consulte outras linhas.
            </p>
          )}
        </div>
        {resultado.modelos.length > 0 ? (
          <>
            <ul>
              {resultado.modelos.map((modelo, indice) => (
                <LinhaModelo
                  key={modelo.modelo}
                  modelo={modelo}
                  primeiro={indice === 0}
                />
              ))}
            </ul>
          </>
        ) : (
          <p className="border-t py-6 text-sm text-muted-foreground">
            Nenhum modelo encontrado para esta aplicação. Revise a aplicação ou
            inclua outras linhas na comparação.
          </p>
        )}
      </div>
    </section>
  )
}
