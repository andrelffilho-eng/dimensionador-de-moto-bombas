import math

# Tabela de comprimentos equivalentes (L_eq em metros) por tipo de conexão e diâmetro nominal (mm)
COMPRIMENTOS_EQUIVALENTES = {
    "Joelho 90° (Raio Curto)": {25: 1.1, 32: 1.5, 40: 1.7, 50: 2.3, 63: 2.9, 75: 3.4},
    "Joelho 45°":              {25: 0.5, 32: 0.6, 40: 0.8, 50: 1.0, 63: 1.3, 75: 1.6},
    "Curva 90° (Raio Longo)":  {25: 0.7, 32: 0.9, 40: 1.1, 50: 1.4, 63: 1.8, 75: 2.1},
    "Curva 45°":              {25: 0.4, 32: 0.5, 40: 0.6, 50: 0.8, 63: 1.0, 75: 1.2},
    "Tê (Passagem Direta)":   {25: 0.6, 32: 0.8, 40: 1.0, 50: 1.3, 63: 1.6, 75: 1.9},
    "Tê (Saída Lateral)":     {25: 2.1, 32: 2.7, 40: 3.3, 50: 4.3, 63: 5.5, 75: 6.5},
}

COEFICIENTES_HW = {
    "PVC / Polietileno (C = 140)": 140.0,
    "Aço Galvanizado / Ferro Fundido (C = 120)": 120.0,
}

# Base de referência de modelos e faixas operacionais (Q em m³/h, AMT em m.c.a.)
# Nota: valores ilustrativos estruturados para seleção; devem ser validados com a curva exata do fabricante.
CATALOGO_MOTOBOMBAS = [
    {
        "modelo": "BC-98 1/2 cv",
        "linha": "Centrífuga Monoestágio (Rotor Fechado)",
        "aplicacoes": ["Abastecimento Residencial / Predial (Água Limpa)", "Irrigação / Agricultura"],
        "q_min": 0.6, "q_max": 4.2,
        "amt_min": 8.0, "amt_max": 24.0,
        "npsh_req_ref": 2.5,
        "potencia": "0,5 cv",
        "autoaspirante": False,
        "obs": "Compacta para água limpa; evitar operação nas extremidades com risco de sobrecarga."
    },
    {
        "modelo": "BC-91 1 cv",
        "linha": "Centrífuga Monoestágio (Rotor Fechado)",
        "aplicacoes": ["Abastecimento Residencial / Predial (Água Limpa)", "Irrigação / Agricultura", "Uso Industrial / Água Bruta"],
        "q_min": 1.5, "q_max": 9.5,
        "amt_min": 12.0, "amt_max": 32.0,
        "npsh_req_ref": 3.0,
        "potencia": "1,0 cv",
        "autoaspirante": False,
        "obs": "Boa versatilidade para transferência e elevação residencial/predial."
    },
    {
        "modelo": "BC-92 1,5 cv",
        "linha": "Centrífuga Monoestágio (Rotor Fechado)",
        "aplicacoes": ["Abastecimento Residencial / Predial (Água Limpa)", "Irrigação / Agricultura", "Uso Industrial / Água Bruta"],
        "q_min": 2.5, "q_max": 14.0,
        "amt_min": 16.0, "amt_max": 38.0,
        "npsh_req_ref": 3.2,
        "potencia": "1,5 cv",
        "autoaspirante": False,
        "obs": "Indicada para maiores alturas manométricas e vazões intermediárias."
    },
    {
        "modelo": "BC-21 / BC-22 2 cv",
        "linha": "Centrífuga Monoestágio (Maior Vazão)",
        "aplicacoes": ["Irrigação / Agricultura", "Abastecimento Residencial / Predial (Água Limpa)", "Uso Industrial / Água Bruta"],
        "q_min": 6.0, "q_max": 28.0,
        "amt_min": 14.0, "amt_max": 36.0,
        "npsh_req_ref": 3.5,
        "potencia": "2,0 cv",
        "autoaspirante": False,
        "obs": "Foco em vazões mais elevadas para irrigação e abastecimento."
    },
    {
        "modelo": "ME-1 / ME-2 (Multiestágios)",
        "linha": "Multiestágios (Alta Pressão)",
        "aplicacoes": ["Abastecimento Residencial / Predial (Água Limpa)", "Pressurização de Rede / Chuveiros"],
        "q_min": 1.0, "q_max": 8.0,
        "amt_min": 25.0, "amt_max": 65.0,
        "npsh_req_ref": 2.2,
        "potencia": "1,0 a 2,0 cv",
        "autoaspirante": False,
        "obs": "Ideal quando há necessidade de alta pressão/AMT com vazão moderada."
    },
    {
        "modelo": "BPR / VFD BC-92 (Pressurização)",
        "linha": "Sistema de Pressurização / Inversor",
        "aplicacoes": ["Pressurização de Rede / Chuveiros", "Abastecimento Residencial / Predial (Água Limpa)"],
        "q_min": 0.5, "q_max": 7.5,
        "amt_min": 12.0, "amt_max": 42.0,
        "npsh_req_ref": 2.5,
        "potencia": "0,5 a 1,5 cv",
        "autoaspirante": False,
        "obs": "Mantém pressão constante ou acionamento automático conforme demanda da rede."
    },
    {
        "modelo": "Solaris / Linha Água Quente",
        "linha": "Recalque Térmico / Aquecimento Solar",
        "aplicacoes": ["Recalque de Água Quente / Aquecimento Solar"],
        "q_min": 0.8, "q_max": 6.5,
        "amt_min": 8.0, "amt_max": 28.0,
        "npsh_req_ref": 2.0,
        "potencia": "0,5 a 1,0 cv",
        "autoaspirante": False,
        "obs": "Construção e vedação preparadas para temperaturas elevadas (verificar limite térmico exato)."
    },
    {
        "modelo": "EKO (Piscinas com Pré-filtro)",
        "linha": "Autoaspirante para Piscinas",
        "aplicacoes": ["Piscinas / Filtração"],
        "q_min": 3.0, "q_max": 18.0,
        "amt_min": 4.0, "amt_max": 16.0,
        "npsh_req_ref": 2.0,
        "potencia": "0,5 a 1,5 cv",
        "autoaspirante": True,
        "obs": "Possui cesto pré-filtro integrado e resistência química para tratamento de piscina."
    },
    {
        "modelo": "MSA-21 / BCS (Sólidos / Efluentes)",
        "linha": "Rotor Semiaberto / Submersível",
        "aplicacoes": ["Esgoto / Água com Sólidos em Suspensão", "Uso Industrial / Água Bruta"],
        "q_min": 4.0, "q_max": 25.0,
        "amt_min": 5.0, "amt_max": 22.0,
        "npsh_req_ref": 3.0,
        "potencia": "1,0 a 3,0 cv",
        "autoaspirante": False,
        "obs": "Projetada para passagem de sólidos em suspensão sem obstrução."
    },
    {
        "modelo": "BPI / SH BPI (Incêndio)",
        "linha": "Prevenção e Combate a Incêndio",
        "aplicacoes": ["Prevenção e Combate a Incêndio"],
        "q_min": 5.0, "q_max": 35.0,
        "amt_min": 20.0, "amt_max": 75.0,
        "npsh_req_ref": 3.5,
        "potencia": "2,0 a 10 cv",
        "autoaspirante": False,
        "obs": "Configuração dedicada a sistemas hidráulicos de combate a incêndio."
    },
    {
        "modelo": "Série FIT (Normalizada / Industrial)",
        "linha": "Normalizada / Monobloco / Mancalizada",
        "aplicacoes": ["Uso Industrial / Água Bruta", "Irrigação / Agricultura", "Abastecimento Residencial / Predial (Água Limpa)"],
        "q_min": 10.0, "q_max": 90.0,
        "amt_min": 15.0, "amt_max": 60.0,
        "npsh_req_ref": 3.8,
        "potencia": "3,0 a 20 cv",
        "autoaspirante": False,
        "obs": "Indicada para demandas industriais, agrícolas e prediais de maior porte."
    },
]


def calcular_perda_carga_hw(vazao_m3h: float, diam_mm: float, comp_total_m: float, c_hw: float) -> tuple[float, float]:
    """Calcula perda de carga (m.c.a.) e velocidade média (m/s) via Hazen-Williams."""
    vazao_m3s = vazao_m3h / 3600.0
    diam_m = diam_mm / 1000.0
    area_m2 = math.pi * (diam_m ** 2) / 4.0
    velocidade_ms = vazao_m3s / area_m2

    j_m_por_m = 10.674 * (vazao_m3s ** 1.852) * (c_hw ** -1.852) * (diam_m ** -4.871)
    perda_total_mca = j_m_por_m * comp_total_m
    return perda_total_mca, velocidade_ms


def avaliar_modelos(
    catalogo: list[dict],
    aplicacao: str,
    vazao_m3h: float,
    amt_mca: float,
    npsh_limite: float,
    afogada: bool,
    incluir_outras_aplicacoes: bool = False
) -> list[dict]:
    """Avalia e ranqueia os modelos conforme vazão, AMT, aplicação e região central."""
    resultados = []

    for item in catalogo:
        compativel_app = aplicacao in item["aplicacoes"]
        if not compativel_app and not incluir_outras_aplicacoes:
            continue

        q_min, q_max = item["q_min"], item["q_max"]
        amt_min, amt_max = item["amt_min"], item["amt_max"]

        q_ok = q_min <= vazao_m3h <= q_max
        amt_ok = amt_min <= amt_mca <= amt_max

        # Distância normalizada até o centro da faixa de Q e AMT (0.0 = centro exato, 1.0 = borda)
        q_centro = (q_min + q_max) / 2.0
        amt_centro = (amt_min + amt_max) / 2.0

        q_dist_norm = abs(vazao_m3h - q_centro) / max((q_max - q_min) / 2.0, 1e-6)
        amt_dist_norm = abs(amt_mca - amt_centro) / max((amt_max - amt_min) / 2.0, 1e-6)
        score_centro = (q_dist_norm + amt_dist_norm) / 2.0

        # Penalidade se estiver fora da faixa de Q ou AMT
        penalidade_fora = 0.0
        if not q_ok:
            penalidade_fora += min(abs(vazao_m3h - q_min), abs(vazao_m3h - q_max)) + 5.0
        if not amt_ok:
            penalidade_fora += min(abs(amt_mca - amt_min), abs(amt_mca - amt_max)) + 5.0
        if not compativel_app:
            penalidade_fora += 10.0

        if q_ok and amt_ok and compativel_app:
            if score_centro <= 0.55:
                status = "Ideal (Região Central)"
                prioridade = 0
            else:
                status = "Atende (Próximo à Borda)"
                prioridade = 1
        elif q_ok or amt_ok:
            status = "Parcial / Revisar Faixa"
            prioridade = 2
        else:
            status = "Fora da Faixa"
            prioridade = 3

        alerta_npsh = item["npsh_req_ref"] > npsh_limite and npsh_limite > 0

        resultados.append({
            **item,
            "compativel_app": compativel_app,
            "q_ok": q_ok,
            "amt_ok": amt_ok,
            "status": status,
            "prioridade": prioridade,
            "score_total": prioridade * 100 + penalidade_fora + score_centro,
            "alerta_npsh": alerta_npsh,
        })

    resultados.sort(key=lambda x: x["score_total"])
    return resultados
