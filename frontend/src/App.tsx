import { Cabecalho } from "@/features/dimensionamento/components/cabecalho"
import { FormularioDimensionamento } from "@/features/dimensionamento/components/formulario"
import { Resultados } from "@/features/dimensionamento/components/resultados"
import { useDimensionamento } from "@/features/dimensionamento/use-dimensionamento"

function App() {
  const { dados, resultado, erro, carregando, alterar, calcular } =
    useDimensionamento()

  return (
    <main className="min-h-screen bg-background">
      <div className="mx-auto max-w-[720px] px-5 pb-20 sm:px-8">
        <Cabecalho />
        <FormularioDimensionamento
          dados={dados}
          alterar={alterar}
          calcular={calcular}
          carregando={carregando}
          erro={erro}
        />
        <div role="status" className="sr-only">
          {resultado
            ? "Cálculo concluído. Resultado disponível abaixo do formulário."
            : ""}
        </div>
        {resultado && <Resultados resultado={resultado} />}
      </div>
    </main>
  )
}

export default App
