import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

type CampoNumeroProps = {
  id: string
  titulo: string
  valor: number
  min: number
  max: number
  step?: number
  descricao?: string
  disabled?: boolean
  onChange: (valor: number) => void
}

export function CampoNumero({
  id,
  titulo,
  valor,
  min,
  max,
  step = 1,
  descricao,
  disabled = false,
  onChange,
}: CampoNumeroProps) {
  return (
    <div className="wizard-field grid content-start gap-2">
      <Label htmlFor={id} className="text-sm font-normal text-muted-foreground">
        {titulo}
      </Label>
      <Input
        id={id}
        name={id}
        type="number"
        required
        min={min}
        max={max}
        step={step}
        className="!h-13 rounded-full border-transparent bg-field px-5 text-base shadow-none md:text-base"
        disabled={disabled}
        aria-describedby={descricao ? `${id}-descricao` : undefined}
        value={valor}
        onChange={(evento) => onChange(Number(evento.target.value))}
      />
      {descricao && (
        <p
          id={`${id}-descricao`}
          className="px-1 text-xs leading-relaxed text-muted-foreground"
        >
          {descricao}
        </p>
      )}
    </div>
  )
}

type CampoSelecaoProps = {
  id: string
  titulo: string
  valor: string
  opcoes: string[]
  rotulos?: Record<string, string>
  onChange: (valor: string) => void
}

export function CampoSelecao({
  id,
  titulo,
  valor,
  opcoes,
  rotulos,
  onChange,
}: CampoSelecaoProps) {
  return (
    <div className="wizard-field grid content-start gap-2">
      <Label htmlFor={id} className="text-sm font-normal text-muted-foreground">
        {titulo}
      </Label>
      <Select
        value={valor}
        onValueChange={(novoValor) => {
          if (novoValor !== null) onChange(novoValor)
        }}
      >
        <SelectTrigger
          id={id}
          className="!h-13 w-full rounded-full border-transparent bg-field px-5 text-base shadow-none"
          title={valor}
        >
          <SelectValue />
        </SelectTrigger>
        <SelectContent
          align="start"
          alignItemWithTrigger={false}
          sideOffset={8}
          className="max-h-80 rounded-2xl p-1 shadow-lg"
        >
          {opcoes.map((opcao) => (
            <SelectItem
              key={opcao}
              value={opcao}
              className="min-h-10 rounded-xl px-3 py-2"
            >
              {rotulos?.[opcao] ?? opcao}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  )
}
