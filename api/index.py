from fastapi import FastAPI, HTTPException
from pydantic import BaseModel, Field

from api.hydraulics import (
    CATALOGO_MOTOBOMBAS,
    COEFICIENTES_HW,
    COMPRIMENTOS_EQUIVALENTES,
    avaliar_modelos,
    calcular_perda_carga_hw,
)

app = FastAPI(title="Dimensionador de Motobombas")


class DadosDimensionamento(BaseModel):
    comprimento_m: float = Field(ge=0, le=5000)
    succao_m: float = Field(ge=0, le=20)
    recalque_m: float = Field(ge=0, le=500)
    vazao_m3h: float = Field(gt=0, le=500)
    diametro_mm: int
    material: str
    aplicacao: str
    afogada: bool = False
    quantidade_conexoes: int = Field(ge=0, le=200)
    tipos_conexoes: list[str] = Field(default_factory=list)
    npsh_limite_m: float = Field(ge=0, le=15)
    incluir_outras_aplicacoes: bool = False


@app.get("/api/health")
def health():
    return {"status": "ok"}


@app.post("/api/calcular")
def calcular(dados: DadosDimensionamento):
    if dados.diametro_mm not in (25, 32, 40, 50, 63, 75):
        raise HTTPException(422, "Diâmetro nominal inválido")
    if dados.material not in COEFICIENTES_HW:
        raise HTTPException(422, "Material inválido")
    if not any(dados.aplicacao in item["aplicacoes"] for item in CATALOGO_MOTOBOMBAS):
        raise HTTPException(422, "Aplicação inválida")
    if any(tipo not in COMPRIMENTOS_EQUIVALENTES for tipo in dados.tipos_conexoes):
        raise HTTPException(422, "Tipo de conexão inválido")
    if dados.quantidade_conexoes and not dados.tipos_conexoes:
        raise HTTPException(422, "Informe ao menos um tipo de conexão")

    leq_medio = (
        sum(COMPRIMENTOS_EQUIVALENTES[tipo][dados.diametro_mm] for tipo in dados.tipos_conexoes)
        / len(dados.tipos_conexoes)
        if dados.quantidade_conexoes else 0.0
    )
    comprimento_equivalente_m = dados.quantidade_conexoes * leq_medio
    perda_mca, velocidade_ms = calcular_perda_carga_hw(
        dados.vazao_m3h,
        dados.diametro_mm,
        dados.comprimento_m + comprimento_equivalente_m,
        COEFICIENTES_HW[dados.material],
    )
    altura_geometrica_m = dados.recalque_m + (0 if dados.afogada else dados.succao_m)
    amt_mca = altura_geometrica_m + perda_mca
    modelos = avaliar_modelos(
        CATALOGO_MOTOBOMBAS,
        dados.aplicacao,
        dados.vazao_m3h,
        amt_mca,
        dados.npsh_limite_m,
        dados.afogada,
        dados.incluir_outras_aplicacoes,
    )
    alertas = []
    if velocidade_ms > 2.5:
        alertas.append("Velocidade acima de 2,5 m/s; avalie aumentar o diâmetro.")
    if not dados.afogada and dados.succao_m > 8:
        alertas.append("Sucção negativa acima do limite prático aproximado de 8 m.")
    if any(modelo["alerta_npsh"] for modelo in modelos):
        alertas.append("Verifique o NPSH disponível e as curvas reais dos modelos sinalizados.")

    return {
        "amt_mca": amt_mca,
        "perda_carga_mca": perda_mca,
        "velocidade_ms": velocidade_ms,
        "altura_geometrica_m": altura_geometrica_m,
        "comprimento_equivalente_m": comprimento_equivalente_m,
        "vazao_m3h": dados.vazao_m3h,
        "modelos": modelos,
        "alertas": alertas,
    }
