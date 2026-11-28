# 💧 Dimensionamento e Seleção de Motobombas (`dim_bombas`)

Aplicação interativa desenvolvida em **Python** e **Streamlit** para auxiliar no dimensionamento hidráulico preliminar e na seleção de motobombas a partir dos parâmetros geométricos, operacionais e de perda de carga da instalação.

---

## 📋 Funcionalidades

- **Interface Web Interativa:** Formulário intuitivo para entrada dos dados do projeto.
- **Cálculo Hidráulico Automatizado:**
  - Estimativa de perdas de carga localizadas pelo método dos comprimentos equivalentes ($L_{\text{eq}}$) para conexões e curvas (joelhos 90°/45°, curvas de raio longo, tês).
  - Cálculo da perda de carga distribuída e total pela fórmula de **Hazen-Williams** ($C = 140$ para PVC/Polietileno e $C = 120$ para Aço/Ferro Fundido).
  - Verificação da velocidade média de escoamento ($\text{m/s}$) na tubulação.
  - Determinação da **Altura Manométrica Total ($\text{AMT}$)** em $\text{m.c.a.}$
- **Seleção e Ranqueamento de Modelos:**
  - Filtragem de famílias e modelos compatíveis conforme a aplicação (abastecimento residencial/predial, pressurização, irrigação, água quente/solar, piscinas, efluentes/sólidos, incêndio e uso industrial).
  - Priorização de modelos operando na **região central** da faixa de vazão ($Q$) e pressão ($\text{AMT}$).
  - Alertas técnicos para **sucção negativa** (bomba não afogada / limite prático de sucção) e verificação de **$\text{NPSH}_{\text{requerido}}$**.

---

## 🛠️ Pré-requisitos

- **Python 3.10+** instalado no sistema.
- **Git** (opcional, para clonar e versionar o repositório).
- Bibliotecas listadas em `requirements.txt`:
  - `streamlit`
  - `plotly`

---

## 🚀 Passo a Passo para Executar o Projeto

### 1. Clonar o repositório
No terminal, baixe o projeto para a sua máquina e acesse a pasta:

```bash
git clone [https://github.com/SEU-USUARIO/dim_bombas.git](https://github.com/SEU-USUARIO/dim_bombas.git)
cd dim_bombas
