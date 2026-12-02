<#
=============================================================================
SCRIPT:       seed-generic-sidebar-agent-rows
FILE:         scripts\seed-generic-sidebar-agent-rows.ps1
VERSION:      1.1.0
AUTHOR:       Generic.Sidebar Team
LAST UPDATED: 2026-12-02
ENVIRONMENT:  PowerShell 7+

OVERVIEW
Creates or updates child picker rows in sidebar_genericsidebaragent and
relates them to a parent sidebar_genericsidebar record.

NOTES
- Requires explicitly supplied, already-authorized Dataverse headers and JSON rows.
- WhatIf still performs authorized reads; it is not an offline mode.
- Upserts by (parent + sidebar_agentkey).
CHANGELOG: v1.1.0 2026-12-02 Remove implicit authentication, sample rows and parent fallback.
=============================================================================
#>

param(
    [Parameter(Mandatory = $true)]
    [string]$OrgUrl,

    [Parameter(Mandatory = $false)]
    [string]$ParentConfigId,

    [Parameter(Mandatory = $false)]
    [string]$ParentTitle,

    [Parameter(Mandatory = $false)]
    [string]$DefaultTokenEndpoint,

    [string]$RowsPath,

    [hashtable]$DataverseHeaders,

    [Parameter(Mandatory = $false)]
    [switch]$WhatIf
)

$ErrorActionPreference = "Stop"
$parentGuid = [guid]::Empty
if (-not [guid]::TryParse($ParentConfigId, [ref]$parentGuid) -or $parentGuid -eq [guid]::Empty) {
    throw "Explicit ParentConfigId must be a nonempty GUID. No parent fallback is permitted."
}
if ($ParentTitle -or $DefaultTokenEndpoint) {
    throw "ParentTitle and DefaultTokenEndpoint are no longer supported. Supply explicit ParentConfigId and reviewed RowsPath."
}
$org = $null
if (-not [uri]::TryCreate($OrgUrl, [UriKind]::Absolute, [ref]$org) -or
    $org.Scheme -ne "https" -or $org.UserInfo -or $org.Query -or $org.Fragment -or
    $org.AbsolutePath -ne "/" -or -not $org.IsDefaultPort) {
    throw "OrgUrl must be an explicit HTTPS environment origin."
}
if (-not $RowsPath) { throw "RowsPath must identify a reviewed JSON manifest; no sample agents are supplied." }
if (-not $DataverseHeaders -or $DataverseHeaders.Authorization -notmatch '^Bearer \S+$') {
    throw "Supply approved same-context DataverseHeaders. This script never signs in or acquires credentials."
}
$manifest = Get-Content -LiteralPath $RowsPath -Raw | ConvertFrom-Json -AsHashtable
if ($manifest.schemaVersion -ne 1 -or $manifest.agents -isnot [array] -or $manifest.agents.Count -eq 0) {
    throw "RowsPath must contain schemaVersion 1 and a nonempty agents array."
}
$rows = $manifest.agents
$allowedFields = @("sidebar_agentkey", "sidebar_name", "sidebar_displayname", "sidebar_description",
    "sidebar_tokenendpoint", "sidebar_embedcode", "sidebar_sortorder", "sidebar_isactive",
    "sidebar_isdefaultagent", "sidebar_authscopeoverride")
$keys = [Collections.Generic.HashSet[string]]::new([StringComparer]::OrdinalIgnoreCase)
foreach ($row in $rows) {
    if ($row -isnot [Collections.IDictionary] -or
        [string]::IsNullOrWhiteSpace($row.sidebar_agentkey) -or
        [string]::IsNullOrWhiteSpace($row.sidebar_name) -or
        $row.sidebar_isactive -isnot [bool] -or $row.sidebar_isdefaultagent -isnot [bool]) {
        throw "Each agent requires a key, name and explicit boolean active/default flags."
    }
    if (-not $keys.Add($row.sidebar_agentkey)) { throw "Duplicate agent key in reviewed manifest." }
    foreach ($field in $row.Keys) {
        if ($field -cnotin $allowedFields) { throw "Unapproved agent field: $field" }
    }
}
$OrgUrl = $org.GetLeftPart([UriPartial]::Authority)
$api = "$OrgUrl/api/data/v9.2"
$parentLogicalName = "sidebar_genericsidebar"
$childLogicalName = "sidebar_genericsidebaragent"
$parentSet = $null
$childSet = $null
$parentBindProperty = $null

function Escape-ODataString {
    param([string]$Value)
    return [string]$Value -replace "'", "''"
}

function Resolve-EntitySetName {
    param(
        $Headers,
        [string]$LogicalName
    )

    $url = "$api/EntityDefinitions(LogicalName='$LogicalName')?`$select=LogicalName,EntitySetName"
    $result = Invoke-RestMethod -Method Get -Uri $url -Headers $Headers
    if (-not $result.EntitySetName) {
        throw "Could not resolve EntitySetName for table $LogicalName"
    }
    return $result.EntitySetName
}

function Resolve-ParentLookupBindProperty {
    param(
        $Headers,
        [string]$ChildLogicalName,
        [string]$LookupAttributeLogicalName
    )

    $url = "$api/EntityDefinitions(LogicalName='$ChildLogicalName')/ManyToOneRelationships?`$select=ReferencingAttribute,ReferencingEntityNavigationPropertyName&`$filter=ReferencingAttribute eq '$LookupAttributeLogicalName'"
    $result = Invoke-RestMethod -Method Get -Uri $url -Headers $Headers
    if ($result.value.Count -ne 1 -or -not $result.value[0].ReferencingEntityNavigationPropertyName) {
        throw "Could not resolve navigation property for $LookupAttributeLogicalName on $ChildLogicalName"
    }
    return $result.value[0].ReferencingEntityNavigationPropertyName
}

function Resolve-ParentConfigId {
    param($Headers)

    $id = $parentGuid.ToString()
    $record = Invoke-RestMethod -Method Get -Uri "$api/$parentSet($id)?`$select=sidebar_genericsidebarid" -Headers $Headers
    if ($record.sidebar_genericsidebarid -ne $id) { throw "Exact requested parent could not be verified." }
    return $id
}

function Find-ChildByKey {
    param(
        $Headers,
        [string]$ParentId,
        [string]$AgentKey
    )

    $safeKey = Escape-ODataString -Value $AgentKey
    $url = "$api/${childSet}?`$select=sidebar_genericsidebaragentid,sidebar_agentkey&`$filter=_sidebar_genericsidebarid_value eq $ParentId and sidebar_agentkey eq '$safeKey'&`$top=2"
    $result = Invoke-RestMethod -Method Get -Uri $url -Headers $Headers
    if ($result.value.Count -gt 1) { throw "Ambiguous existing agent key; no rows were written." }
    if ($result.value.Count -gt 0) {
        $id = [guid]::Empty
        if (-not [guid]::TryParse($result.value[0].sidebar_genericsidebaragentid, [ref]$id) -or $id -eq [guid]::Empty) {
            throw "Existing agent row has an invalid identity."
        }
        return $id.ToString()
    }
    return $null
}

$headers = $DataverseHeaders.Clone()
$headers["Accept"] = "application/json"
$headers["Content-Type"] = "application/json"
$parentSet = Resolve-EntitySetName -Headers $headers -LogicalName $parentLogicalName
$childSet = Resolve-EntitySetName -Headers $headers -LogicalName $childLogicalName
$parentBindProperty = Resolve-ParentLookupBindProperty -Headers $headers -ChildLogicalName $childLogicalName -LookupAttributeLogicalName "sidebar_genericsidebarid"
$resolvedParentId = Resolve-ParentConfigId -Headers $headers

$plan = @(
foreach ($row in $rows) {
    $existingId = Find-ChildByKey -Headers $headers -ParentId $resolvedParentId -AgentKey $row.sidebar_agentkey

    $payload = @{} + $row
    $payload["$parentBindProperty@odata.bind"] = "/$parentSet($resolvedParentId)"

    [pscustomobject]@{
        Method = $(if ($existingId) { "Patch" } else { "Post" })
        Uri = $(if ($existingId) { "$api/$childSet($existingId)" } else { "$api/$childSet" })
        AgentKey = $row.sidebar_agentkey
        Payload = $payload
    }
}
)

foreach ($action in $plan) {
    if (-not $WhatIf) {
        Invoke-RestMethod -Method $action.Method -Uri $action.Uri -Headers $headers -Body ($action.Payload | ConvertTo-Json -Depth 10) | Out-Null
    }
    [pscustomobject]@{
        Status = $(if ($WhatIf) { "Planned" } else { "Applied" })
        Method = $action.Method
        AgentKey = $action.AgentKey
        ParentId = $resolvedParentId
    }
}
