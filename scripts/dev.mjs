import { spawn, spawnSync } from "node:child_process"
import { createHash } from "node:crypto"
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs"
import { dirname, join, resolve } from "node:path"
import { fileURLToPath } from "node:url"

const raiz = resolve(dirname(fileURLToPath(import.meta.url)), "..")
const frontend = join(raiz, "frontend")
const windows = process.platform === "win32"
const pythonVenv = join(raiz, ".venv", windows ? "Scripts/python.exe" : "bin/python")
const requisitos = join(raiz, "requirements.txt")
const pacoteFrontend = join(frontend, "package-lock.json")
const marcaPython = join(raiz, ".venv", ".requirements-hash")
const marcaFrontend = join(frontend, "node_modules", ".package-lock-hash")

function hash(arquivo) {
  return createHash("sha256").update(readFileSync(arquivo)).digest("hex")
}

function marcaAtual(marca, valor) {
  return existsSync(marca) && readFileSync(marca, "utf8") === valor
}

function executar(comando, argumentos, cwd) {
  const resultado = spawnSync(comando, argumentos, { cwd, stdio: "inherit", windowsHide: true })
  if (resultado.error || resultado.status !== 0) {
    throw new Error(`Falha ao executar ${comando}.`)
  }
}

function encontrarPython() {
  const candidatos = windows
    ? [["py", ["-3.12"]], ["python", []]]
    : [["python3.12", []], ["python3", []], ["python", []]]

  for (const [comando, prefixo] of candidatos) {
    const teste = spawnSync(comando, [...prefixo, "--version"], {
      encoding: "utf8", windowsHide: true,
    })
    if (teste.status === 0 && /Python 3\.12\./.test(`${teste.stdout} ${teste.stderr}`)) {
      return { comando, prefixo }
    }
  }

  return null
}

function instalarFrontend() {
  const lockHash = hash(pacoteFrontend)
  if (marcaAtual(marcaFrontend, lockHash)) return

  console.log("\nPreparando dependências do frontend…")
  const npmCli = process.env.npm_execpath
  if (npmCli) {
    executar(process.execPath, [npmCli, "ci"], frontend)
  } else {
    executar(windows ? "npm.cmd" : "npm", ["ci"], frontend)
  }
  mkdirSync(dirname(marcaFrontend), { recursive: true })
  writeFileSync(marcaFrontend, lockHash)
}

function prepararPython() {
  const python = encontrarPython()
  if (!python) {
    throw new Error(
      "Python 3.12 não encontrado. Instale com: winget install -e --id Python.Python.3.12\nDepois feche e reabra o terminal e execute npm run dev novamente."
    )
  }

  if (!existsSync(pythonVenv)) {
    console.log("\nCriando ambiente Python…")
    executar(python.comando, [...python.prefixo, "-m", "venv", ".venv"], raiz)
  }

  const versaoVenv = spawnSync(pythonVenv, ["--version"], { encoding: "utf8", windowsHide: true })
  if (versaoVenv.status !== 0 || !/Python 3\.12\./.test(`${versaoVenv.stdout} ${versaoVenv.stderr}`)) {
    throw new Error("O ambiente .venv não usa Python 3.12. Recrie esse ambiente antes de iniciar.")
  }

  const requisitosHash = hash(requisitos)
  if (!marcaAtual(marcaPython, requisitosHash)) {
    console.log("\nPreparando dependências Python…")
    executar(pythonVenv, ["-m", "pip", "install", "-r", "requirements.txt"], raiz)
    writeFileSync(marcaPython, requisitosHash)
  }
}

try {
  prepararPython()
  instalarFrontend()
} catch (erro) {
  console.error(`\n${erro instanceof Error ? erro.message : erro}`)
  process.exit(1)
}

console.log("\nIniciando API em http://127.0.0.1:8000 e site em http://127.0.0.1:5173")
console.log("Pressione Ctrl+C para encerrar os dois servidores.\n")

const api = spawn(pythonVenv, ["-m", "uvicorn", "api.index:app", "--reload", "--port", "8000"], {
  cwd: raiz, stdio: "inherit", windowsHide: true,
})
const vite = spawn(process.execPath, [join(frontend, "node_modules", "vite", "bin", "vite.js"), "--host", "127.0.0.1"], {
  cwd: frontend, stdio: "inherit", windowsHide: true,
})

let encerrando = false
function encerrar(codigo = 0) {
  if (encerrando) return
  encerrando = true
  api.kill()
  vite.kill()
  process.exitCode = codigo
}

api.on("error", (erro) => { console.error(`API: ${erro.message}`); encerrar(1) })
vite.on("error", (erro) => { console.error(`Vite: ${erro.message}`); encerrar(1) })
api.on("exit", (codigo) => { if (!encerrando) encerrar(codigo || 1) })
vite.on("exit", (codigo) => { if (!encerrando) encerrar(codigo || 1) })
process.on("SIGINT", () => encerrar())
process.on("SIGTERM", () => encerrar())
