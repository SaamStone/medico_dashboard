$ErrorActionPreference = 'Stop'

$projectRoot = $PSScriptRoot
$litertCli = Join-Path $projectRoot '.venv-medgemma\Scripts\litert-lm.exe'

if (-not (Test-Path -LiteralPath $litertCli)) {
  throw 'LiteRT-LM is not installed in .venv-medgemma. See MEDGEMMA_SETUP.md.'
}

& $litertCli serve --host 127.0.0.1 --port 9379
