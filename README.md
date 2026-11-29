# Dimensionador de Motobombas

Aplicação para estimativa preliminar da altura manométrica total (AMT) e comparação de motobombas. A interface nova usa React, TypeScript, Vite e componentes shadcn/ui com **Base UI**. A API e os cálculos continuam em Python.

## Estrutura

- `frontend/src/App.tsx`: composição da página.
- `frontend/src/features/dimensionamento/`: tipos, opções, acesso à API, estado, formulário e resultados.
- `frontend/src/components/ui/`: componentes shadcn/ui com Base UI.
- `scripts/dev.mjs`: preparação local e inicialização dos dois servidores com `npm run dev`.
- `api/index.py`: endpoints FastAPI (`/api/health` e `/api/calcular`).
- `api/hydraulics.py`: fórmula de Hazen–Williams, conexões e catálogo de referência, extraídos do aplicativo original.
- `dim_bombas.py`: aplicativo Streamlit original, mantido para consulta durante a migração.
- `vercel.json`: build do Vite e roteamento da API Python na Vercel.

## Desenvolvimento local

Requer Node.js e Python 3.12. No Windows, se Python ainda não estiver instalado:

```powershell
winget install -e --id Python.Python.3.12
```

Feche e reabra o terminal após instalar. Então, na raiz do repositório:

```bash
npm run dev
```

Esse comando cria `.venv`, instala as dependências Python e do frontend quando necessário e inicia os dois servidores. Abra `http://127.0.0.1:5173`. Pressione `Ctrl+C` para encerrar.

Para verificar apenas o frontend:

```bash
cd frontend
npm ci
npm run build
npm run lint
```

O Vite encaminha `/api` para a API local em `127.0.0.1:8000`.

## Vercel

Importe este repositório na Vercel usando a **raiz do repositório** como Root Directory. O arquivo `vercel.json` executa o build em `frontend/`, publica `frontend/dist` e encaminha `/api/*` para a função Python. Configure a versão Python 3.12 conforme `.python-version`.

## Limites do cálculo

O catálogo contém faixas **ilustrativas**. A seleção compara vazão e AMT com essas faixas, não com curvas reais de fabricante. O campo de NPSH é apenas um limite informado para alerta: o NPSH disponível da instalação ainda não é calculado. Confirme projetos reais com dados do fabricante e revisão técnica.
