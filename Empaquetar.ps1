# Empaqueta los archivos de la web sin publicar ni modificar el repositorio.
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.IO.Compression.FileSystem
Add-Type -AssemblyName System.IO.Compression
$base = $PSScriptRoot
$folder = Join-Path $base 'entrega'
New-Item -ItemType Directory -Path $folder -Force | Out-Null
$zipPath = Join-Path $folder 'PrinzDecor-web.zip'
$tmp = Join-Path $folder ('PrinzDecor-' + [guid]::NewGuid().ToString('N') + '.tmp')

$names = @(
  'index.html','nosotros.html','proyectos.html','producto.html','carrito.html','legal.html',
  'styles.css','inicio.css','editorial.css','compra.css','modelo.css',
  'app.js','inicio.js','editorial.js','catalogo.js','comparar.js','modelo.js',
  'producto.js','carrito.js','carrito-pagina.js','legal.js','.nojekyll'
)
$names += Get-ChildItem -LiteralPath (Join-Path $base 'assets') -File |
  Where-Object { $_.Extension -in '.webp','.woff2','.svg' -or $_.Name -like 'LICENCIA-*.txt' -or $_.Name -eq 'visor-3d.js' } |
  ForEach-Object { 'assets/' + $_.Name }
$names += Get-ChildItem -LiteralPath (Join-Path $base 'modelos') -File -Filter '*.glb' |
  ForEach-Object { 'modelos/' + $_.Name }

foreach ($name in $names) {
  if (!(Test-Path -LiteralPath (Join-Path $base $name) -PathType Leaf)) { throw "Falta $name" }
}
$zip = [IO.Compression.ZipFile]::Open($tmp, [IO.Compression.ZipArchiveMode]::Create)
try {
  foreach ($name in $names) {
    $inputPath = Join-Path $base $name
    [IO.Compression.ZipFileExtensions]::CreateEntryFromFile($zip, $inputPath, $name, [IO.Compression.CompressionLevel]::Optimal) | Out-Null
  }
} finally {
  $zip.Dispose()
}
$check = [IO.Compression.ZipFile]::OpenRead($tmp)
try {
  if ($check.Entries.Count -ne $names.Count -or !$check.GetEntry('index.html')) { throw 'Archivo ZIP incompleto' }
} finally {
  $check.Dispose()
}
if (Test-Path -LiteralPath $zipPath) {
  [IO.File]::Replace($tmp, $zipPath, [System.Management.Automation.Language.NullString]::Value)
} else {
  [IO.File]::Move($tmp, $zipPath)
}
Get-Item -LiteralPath $zipPath | Select-Object FullName,Length

