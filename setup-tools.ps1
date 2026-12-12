# Development tools only. Run from a network-connected Windows PowerShell.
[CmdletBinding()]
param(
  [ValidateSet("All","DemoLab","LangCore","Glass")]
  [string]$Tool = "All",
  [string]$ToolsRoot = (Join-Path $HOME "GeoSuite-Tools"),
  [switch]$SkipSkills
)
$ErrorActionPreference = "Stop"
$failed = @()
function Invoke-CheckedCommand([string]$Program, [string[]]$Arguments) {
  & $Program @Arguments
  if ($LASTEXITCODE -ne 0) { throw "$Program returned $LASTEXITCODE" }
}
$repo = @{
  DemoLab = 'google-gemini/demolab'
  LangCore = 'Misakago/langcore-live2d-studio'
  Glass = 'bilalgursen/liquid-glass'
}
$skills = @{
  DemoLab = @('gemini-frontend-design','nano-banana-parallax')
  LangCore = @('nb3-live2d-studio')
  Glass = @('liquid-glass')
}
$nodeMajor = [int](& node -p "process.versions.node.split('.')[0]")
if ($nodeMajor -lt 22) {throw "Use Node 22 or newer."}
New-Item -Path $ToolsRoot -ItemType Directory -Force | Out-Null
foreach ($item in @("DemoLab","LangCore","Glass")) {
  if ($Tool -ne "All" -and $Tool -ne $item) { continue }
  $url = "https://github.com/$($repo[$item]).git"
  $folder = Join-Path $ToolsRoot $item
  try {
    if (!(Test-Path -LiteralPath $folder)) {
      Invoke-CheckedCommand "git" @("clone","--depth","1",$url,$folder)
    }
    $remote = & git -C $folder remote get-url origin
    if ($remote -ne $url) { throw "Unexpected project in $folder" }
    if (!$SkipSkills) {
      Push-Location $ToolsRoot
      try {
        foreach ($skill in $skills[$item]) {
          Invoke-CheckedCommand "npx.cmd" @("--yes","skills","add",$folder,"--skill",$skill,"--agent","codex","--yes")
        }
      } finally { Pop-Location }
    }
    if ($item -ne "Glass") {
      $path = if ($item -eq "DemoLab") { Join-Path $folder "skills/nano-banana-parallax/scripts" } else { $folder }
      Push-Location $path
      try {
        Invoke-CheckedCommand "npm.cmd" @("install","--no-audit","--no-fund")
        if ($item -eq "DemoLab") {
          Invoke-CheckedCommand "npx.cmd" @("playwright","install","chromium")
          Invoke-CheckedCommand "node" @("--check","layer_pipeline.mjs")
        } else { Invoke-CheckedCommand "npm.cmd" @("run","build") }
      } finally { Pop-Location }
    }
    Write-Host "$item ready in $folder"
  } catch {
    Write-Warning "$item failed. $_"
    $failed += $item
  }
}
if ($failed.Count) { throw ("Incomplete installations - " + ($failed -join ", ")) }
