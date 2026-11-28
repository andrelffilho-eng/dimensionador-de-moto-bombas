import math
import streamlit as st

st.set_page_config(
    page_title="Dimensionamento de Motobombas",
    page_icon="💧",
    layout="wide"
)

st.title("Dimensionamento e Seleção de Motobombas")
st.markdown(
    "Preencha os parâmetros geométricos, operacionais e de tubulação para calcular "
    "a **Altura Manométrica Total (AMT)** e selecionar os **modelos ideais**."
)

st.divider()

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


with st.form(key="form_dimensionamento"):
    st.subheader("1. Parâmetros Geométricos e de Instalação")
    col1, col2, col3 = st.columns(3)

    with col1:
        distancia_abastecimento = st.number_input(
            label="Comprimento linear de tubulação (m)",
            min_value=0.0,
            max_value=5000.0,
            value=20.0,
            step=1.0
        )
        trabalha_afogada = st.radio(
            label="A bomba trabalha afogada?",
            options=["Sim (Sucção positiva)", "Não (Sucção negativa / com elevação)"],
            index=1
        )

    with col2:
        altura_succao = st.number_input(
            label="Altura geométrica de sucção (m)",
            min_value=0.0,
            max_value=20.0,
            value=2.0,
            step=0.5
        )
        altura_recalque = st.number_input(
            label="Altura geométrica de recalque (m)",
            min_value=0.0,
            max_value=500.0,
            value=8.0,
            step=0.5
        )

    with col3:
        vazao_m3h = st.number_input(
            label="Vazão desejada (m³/h)",
            min_value=0.1,
            max_value=500.0,
            value=3.0,
            step=0.2
        )
        npsh_requerido = st.number_input(
            label="NPSH Requerido limite (m.c.a.)",
            min_value=0.0,
            max_value=15.0,
            value=3.0,
            step=0.1
        )

    st.subheader("2. Tubulação, Conexões e Aplicação")
    col4, col5, col6 = st.columns(3)

    with col4:
        diametro_mm = st.selectbox(
            label="Diâmetro nominal da tubulação (mm)",
            options=[25, 32, 40, 50, 63, 75],
            index=2
        )
        material_tubo = st.selectbox(
            label="Material da tubulação",
            options=list(COEFICIENTES_HW.keys()),
            index=0
        )

    with col5:
        aplicacao = st.selectbox(
            label="Qual a aplicação da bomba?",
            options=[
                "Abastecimento Residencial / Predial (Água Limpa)",
                "Pressurização de Rede / Chuveiros",
                "Irrigação / Agricultura",
                "Recalque de Água Quente / Aquecimento Solar",
                "Piscinas / Filtração",
                "Esgoto / Água com Sólidos em Suspensão",
                "Prevenção e Combate a Incêndio",
                "Uso Industrial / Água Bruta"
            ]
        )
        mostrar_alternativas_gerais = st.checkbox(
            label="Exibir também modelos de outras aplicações para comparação",
            value=False
        )

    with col6:
        qtd_curvas = st.number_input(
            label="Quantidade total de conexões/curvas",
            min_value=0,
            max_value=200,
            value=4,
            step=1
        )
        tipos_curva = st.multiselect(
            label="Tipos de curva/conexão presentes",
            options=list(COMPRIMENTOS_EQUIVALENTES.keys()),
            default=["Joelho 90° (Raio Curto)"]
        )

    st.markdown("---")
    submit_button = st.form_submit_button(
        label="Calcular AMT e Selecionar Modelos",
        use_container_width=True,
        type="primary"
    )

if submit_button:
    afogada = trabalha_afogada.startswith("Sim")
    c_hw = COEFICIENTES_HW[material_tubo]

    if qtd_curvas > 0 and tipos_curva:
        leq_medio = sum(
            COMPRIMENTOS_EQUIVALENTES[tipo][diametro_mm] for tipo in tipos_curva
        ) / len(tipos_curva)
        perda_localizada_equiv_m = qtd_curvas * leq_medio
    else:
        leq_medio = 0.0
        perda_localizada_equiv_m = 0.0

    comprimento_total_equiv = distancia_abastecimento + perda_localizada_equiv_m
    perda_carga_mca, velocidade_ms = calcular_perda_carga_hw(
        vazao_m3h=vazao_m3h,
        diam_mm=diametro_mm,
        comp_total_m=comprimento_total_equiv,
        c_hw=c_hw
    )

    altura_geometrica_mca = altura_recalque + (0.0 if afogada else altura_succao)
    amt_mca = altura_geometrica_mca + perda_carga_mca

    st.success("Dimensionamento e filtragem de modelos concluídos!")

    m1, m2, m3, m4 = st.columns(4)
    m1.metric("AMT Calculada", f"{amt_mca:.2f} m.c.a.")
    m2.metric("Vazão de Projeto", f"{vazao_m3h:.2f} m³/h")
    m3.metric("Perda de Carga (h_f)", f"{perda_carga_mca:.2f} m.c.a.")
    m4.metric("Velocidade na Tubulação", f"{velocidade_ms:.2f} m/s")

    candidatos = avaliar_modelos(
        catalogo=CATALOGO_MOTOBOMBAS,
        aplicacao=aplicacao,
        vazao_m3h=vazao_m3h,
        amt_mca=amt_mca,
        npsh_limite=npsh_requerido,
        afogada=afogada,
        incluir_outras_aplicacoes=mostrar_alternativas_gerais
    )

    st.subheader("Modelos Selecionados para o Ponto (Q, AMT)")

    if not candidatos:
        st.warning("Nenhum modelo encontrado para os critérios atuais.")
    else:
        melhor = candidatos[0]
        if melhor["prioridade"] <= 1:
            st.info(
                f"**Melhor Correspondência:** `{melhor['modelo']}` ({melhor['linha']}) — "
                f"**Status:** {melhor['status']} | **Potência:** {melhor['potencia']}\n\n"
                f"{melhor['obs']}"
            )
        else:
            st.warning(
                f"**Atenção:** Nenhum modelo da base atende plenamente a `Q = {vazao_m3h:.2f} m³/h` e "
                f"`AMT = {amt_mca:.2f} m.c.a.` simultaneamente. O mais próximo é `{melhor['modelo']}` "
                f"({melhor['status']}). Considere ajustar o diâmetro da tubulação ou a vazão."
            )

        tabela_modelos = [
            {
                "Modelo": c["modelo"],
                "Status": c["status"],
                "Potência": c["potencia"],
                "Faixa Q (m³/h)": f"{c['q_min']:.1f} – {c['q_max']:.1f}",
                "Faixa AMT (m.c.a.)": f"{c['amt_min']:.1f} – {c['amt_max']:.1f}",
                "NPSH req ref. (m.c.a.)": f"{c['npsh_req_ref']:.1f}",
                "Alerta NPSH": "Sim" if c["alerta_npsh"] else "Não",
                "Linha": c["linha"],
            }
            for c in candidatos
        ]
        st.dataframe(tabela_modelos, use_container_width=True, hide_index=True)

        for c in candidatos:
            if c["alerta_npsh"]:
                st.warning(
                    f"**{c['modelo']}:** NPSH requerido de referência ({c['npsh_req_ref']:.1f} m.c.a.) "
                    f"acima do limite informado ({npsh_requerido:.1f} m.c.a.). Verifique risco de cavitação."
                )

    with st.expander("Memória de Cálculo e Alertas Hidráulicos", expanded=False):
        st.write(f"- **Comprimento linear:** `{distancia_abastecimento:.1f} m`")
        st.write(f"- **Comprimento equivalente das conexões:** `{perda_localizada_equiv_m:.2f} m` (L_eq médio = `{leq_medio:.2f} m` para DN `{diametro_mm} mm`)")
        st.write(f"- **Comprimento total equivalente:** `{comprimento_total_equiv:.2f} m`")
        st.write(f"- **Desnível geométrico:** `{altura_geometrica_mca:.2f} m.c.a.`")
        if velocidade_ms > 2.5:
            st.warning(f"Velocidade de {velocidade_ms:.2f} m/s acima de 2,5 m/s; avalie aumentar o diâmetro nominal.")
        if not afogada and altura_succao > 8.0:
            st.error(f"Sucção negativa de {altura_succao:.1f} m acima do limite prático de ~8 m.c.a.")