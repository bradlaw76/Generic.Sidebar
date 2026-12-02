<#
=============================================================================
COMPONENT:    Pinned External Framework Adapter
FILE:         scripts/engineering/framework.ps1
VERSION:      1.0.1
AUTHOR:       Generic.Sidebar Team
LAST UPDATED: 2026-12-02
ENVIRONMENT:  PowerShell 7 | Git | Python 3.11+
OVERVIEW:     Use upstream lessons/queue APIs without vendoring a framework fork.
ARCHITECTURE: Exact clean external checkout; state must be outside source trees.
FEATURES:     New-state initialization, pinned lesson retrieval, guarded queue.
PREREQUISITES: Reviewed external checkout at config/engineering-frameworks.json.
SECURITY MODEL: No tenant, services, worker, remote execution, or ownership claim.
KNOWN LIMITATIONS: QueueNext writes external reports; arbitrary task import is
not supported upstream. The pinned runtime is a prerelease, not production-ready.
TEST CASES:   Initialize/Lessons exercised against isolated H011 state.
CHANGELOG:    v1.0.1 2026-12-02 H011-R2 isolate Python cache reads and bound calls.
              v1.0.0 2026-12-02 H011 exact-revision external runtime integration.
NON-NEGOTIABLES: Never reclaim a writer, install packages, or synchronize source.
=============================================================================
#>
[CmdletBinding()]
param(
    [Parameter(Mandatory)][string]$RuntimeRoot,
    [Parameter(Mandatory)][string]$StateRoot,
    [ValidateSet("Initialize", "Lessons", "QueueNext")][string]$Action = "Lessons"
)
$ErrorActionPreference = "Stop"
$root = Split-Path -Parent (Split-Path -Parent $PSScriptRoot)
$lock = Get-Content -Raw -LiteralPath (Join-Path $root "config\engineering-frameworks.json") | ConvertFrom-Json
$pin = $lock.frameworks | Where-Object repository -eq "bradlaw76/Power-Platform-vs-code-starter-automation-pipeline"
$runtime = (Resolve-Path -LiteralPath $RuntimeRoot).Path
$state = [IO.Path]::GetFullPath($StateRoot)
foreach ($source in @($root, $runtime)) {
    if ($state.Equals($source, [StringComparison]::OrdinalIgnoreCase) -or
        $state.StartsWith($source + [IO.Path]::DirectorySeparatorChar, [StringComparison]::OrdinalIgnoreCase)) {
        throw "Framework state must be outside repository and runtime source trees."
    }
}
$revision = & git -C $runtime rev-parse HEAD
if ($LASTEXITCODE -ne 0 -or $revision -cne $pin.revision) { throw "Framework revision mismatch." }
$changes = & git -C $runtime status --porcelain --untracked-files=all
if ($LASTEXITCODE -ne 0 -or $changes) { throw "Framework checkout must be clean, including untracked files." }
$catalog = Join-Path $runtime "demo_builder\resources\lessons.json"
$catalogBytes = [Text.Encoding]::UTF8.GetBytes([IO.File]::ReadAllText($catalog).Replace("`r`n", "`n"))
$catalogHash = [Convert]::ToHexString([Security.Cryptography.SHA256]::HashData($catalogBytes))
if ($pin.lessonCatalogSha256 -notmatch '^[a-f0-9]{64}$' -or $catalogHash -ine $pin.lessonCatalogSha256) {
    throw "Pinned lesson catalog bytes mismatch."
}
if ($Action -eq "Initialize" -and (Test-Path -LiteralPath $state)) {
    throw "Initialize requires a new state directory; existing state is never overwritten."
}
if ($Action -ne "Initialize" -and -not (Test-Path -LiteralPath (Join-Path $state ".demo-workspace.json") -PathType Leaf)) {
    throw "Initialize an isolated framework workspace first."
}
if ($Action -eq "QueueNext" -and (Test-Path -LiteralPath (Join-Path $state "spec-kit.json"))) {
    throw "Queue reporting can synchronize enabled Spec Kit projections; this adapter refuses configured synchronization."
}
$entrypoint = @'
import json, runpy, sys
from pathlib import Path
sys.path.insert(0, sys.argv[1])
state, action = Path(sys.argv[2]).resolve(), sys.argv[3]
for source in (Path(sys.argv[1]).resolve(), Path(sys.argv[4]).resolve()):
    if state == source or source in state.parents:
        raise SystemExit("Resolved state must be outside source trees.")
if action == "Lessons":
    from demo_builder.lessons import pin_lessons, load_lessons
    pin = pin_lessons(state)
    catalog = load_lessons(state, pin)
    ids = {"L006", "L007", "L008", "L009", "L015", "L031"}
    print(json.dumps({"pin": pin, "rules": [r for r in catalog["rules"] if r["id"] in ids]}))
else:
    sys.argv = ["demo_builder", "init", "--workspace", str(state), "--name", "H011-GSB",
                "--mode", "assess", "--goal", "Local Sidebar preflight and coordination"] if action == "Initialize" else [
                "demo_builder", "task", "next", "--workspace", str(state)]
    runpy.run_module("demo_builder", run_name="__main__")
'@
$cache = Join-Path ([IO.Path]::GetTempPath()) ("gsb-h011-python-" + [Guid]::NewGuid().ToString("N"))
New-Item -ItemType Directory -Path $cache -ErrorAction Stop | Out-Null
try {
    $process = [Diagnostics.Process]::new()
    try {
        $process.StartInfo.FileName = "python"
        $process.StartInfo.UseShellExecute = $false
        $process.StartInfo.RedirectStandardOutput = $true
        $process.StartInfo.RedirectStandardError = $true
        foreach ($argument in @("-I", "-B", "-X", "utf8", "-X", "pycache_prefix=$cache",
                                "-c", $entrypoint, $runtime, $state, $Action, $root)) {
            $process.StartInfo.ArgumentList.Add($argument)
        }
        if (-not $process.Start()) { throw "Could not start the reviewed framework interpreter." }
        $stdout = $process.StandardOutput.ReadToEndAsync()
        $stderr = $process.StandardError.ReadToEndAsync()
        if (-not $process.WaitForExit(60000)) {
            $process.Kill($true)
            $process.WaitForExit()
            throw "Framework $Action exceeded 60 seconds. Do not retry unchanged."
        }
        $output = $stdout.GetAwaiter().GetResult()
        $diagnostic = $stderr.GetAwaiter().GetResult()
        if ($output) { Write-Output $output.TrimEnd() }
        if ($diagnostic) { [Console]::Error.Write($diagnostic) }
        if ($process.ExitCode -ne 0) {
            throw "Framework $Action failed with exit code $($process.ExitCode). Do not retry unchanged."
        }
    }
    finally { $process.Dispose() }
}
finally {
    Remove-Item -LiteralPath $cache -Recurse -Force -ErrorAction Stop
}
