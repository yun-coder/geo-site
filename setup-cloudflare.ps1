[CmdletBinding()]
param([switch]$VerifyOnly)
$ErrorActionPreference = 'Stop'
$endpoint = 'https://mcp.cloudflare.com/mcp'
function Get-CloudflareRegistration {
    $servers = & codex.cmd mcp list --json
    if ($LASTEXITCODE -ne 0) { throw 'Cannot read Codex MCP settings.' }
    ($servers | ConvertFrom-Json) | Where-Object { $_.name -eq 'cloudflare' }
}
$server = Get-CloudflareRegistration
if ($server -and $server.transport.url -ne $endpoint) {
    throw 'An existing Cloudflare entry points to another URL. No changes made.'
}
if (!$VerifyOnly) {
    & npx.cmd -y skills add cloudflare/skills --skill '*' --yes --global
    if ($LASTEXITCODE -ne 0) { Write-Warning 'Cloudflare skills installation failed.' }
    if (!$server) {
        & codex.cmd mcp add cloudflare --url $endpoint
        $server = Get-CloudflareRegistration
    }
    if (!$server.enabled) { throw 'Cloudflare MCP is missing or disabled.' }
    if ($server.auth_status -ne 'o_auth' -and $server.auth_status -ne 'oauth') {
        & codex.cmd mcp login cloudflare
        if ($LASTEXITCODE -ne 0) { throw 'Cloudflare OAuth login failed.' }
        $server = Get-CloudflareRegistration
    }
}
if (!$server) { throw 'Cloudflare MCP has not been registered in the current Codex profile.' }
$server | Select-Object name,enabled,auth_status,@{Name='url';Expression={$_.transport.url}} | Format-List
if (!$server.enabled -or $server.auth_status -notin @('o_auth','oauth')) {
    throw 'Cloudflare OAuth is not verified.'
}
Write-Host 'Codex reports OAuth configured. Pages access requires a separate read-only project check.'
