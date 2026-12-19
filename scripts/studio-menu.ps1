# Run from the repository root using PowerShell 7. Generates a local candidate only.
param([Parameter(Mandatory)][string]$BaseZip,[Parameter(Mandatory)][string]$OutputZip)
$ErrorActionPreference='Stop'
Add-Type -AssemblyName System.IO.Compression.FileSystem
if((Get-FileHash -LiteralPath $BaseZip).Hash -ne 'C08F00DC31A792208F3B69C63BC009D51007DA1DC32B2F450E5751B9F2ACEA6D'){throw 'Unexpected App Studio template'}
if(Test-Path -LiteralPath $OutputZip){throw 'Choose a new filename'}
if([IO.Path]::GetExtension($OutputZip) -ne '.zip'){throw 'Expected .zip'}
function Read-EntryText($Entry){
 $reader=[IO.StreamReader]::new($Entry.Open())
 try{return $reader.ReadToEnd().Replace("`r`n","`n")}finally{$reader.Dispose()}
}
function Extract-Section($Text,$Start,$End){
 $a=$Text.IndexOf($Start,[StringComparison]::Ordinal)
 if($a -lt 0){throw "Missing $Start"}
 $b=$Text.IndexOf($End,$a,[StringComparison]::Ordinal)
 if($b -lt 0){throw "Missing $End"}
 return $Text.Substring($a,$b-$a)
}
$src=[IO.Compression.ZipFile]::OpenRead((Resolve-Path $BaseZip).Path)
$buffer=[IO.MemoryStream]::new()
$out=[IO.Compression.ZipArchive]::new($buffer,'Create',$true)
try{
 $web=(Get-Content app/page.tsx -Raw).Replace("`r`n","`n")
 $app=Read-EntryText $src.GetEntry('app/page.tsx')
 $app=$app.Replace('import Listings,', (Extract-Section $web 'import {MenuPanel' 'import Listings,')+'import Listings,')
 $app=$app.Replace('  const landingToggle=',(Extract-Section $web '  const en=bookLang' '  const landingToggle=')+'  const landingToggle=')
 $old=Extract-Section $app '<header className="relative z-50' '<LandingRoleButton'
 $new=Extract-Section $web '<header className="relative z-50' '<LandingRoleButton'
 $app=$app.Replace($old,$new.Replace("'/whitepaper","'https://wanted-pi-chi.vercel.app/whitepaper"))
 $app=$app.Replace((Extract-Section $app 'function WantedShareCard(' 'function PiTestPaymentCard('),'')
 if($app.Contains('id="test-payment"')){$app=$app.Replace('id="test-payment"','id="test-payment" tabIndex={-1}')}
 else{$app=$app.Replace('<PiTestPaymentCard busy={busy} onClick={startPiTestPayment} status={piPaymentStatus} />','<div id="test-payment" tabIndex={-1}><PiTestPaymentCard busy={busy} onClick={startPiTestPayment} status={piPaymentStatus} /></div>')}
 if(!$app.Contains('id="test-payment"') -or !$app.Contains('<MenuPanel') -or !$app.Contains('vercel.app/whitepaper') -or $app.Contains('<WantedShareCard')){throw 'Menu mismatch'}
 $market=Read-EntryText $src.GetEntry('components/market.tsx')
 $reference=(Get-Content components/market.tsx -Raw).Replace("`r`n","`n")
 $market=$market.Replace('import credits',(Extract-Section $reference 'import Exchanges' 'import credits')+'import credits')
 $market=$market.Replace('const chatButton=',(Extract-Section $reference 'const exchange=(target' 'const chatButton=')+'const chatButton=')
 $market=$market.Replace('<div className="actions">{chatButton}{reload}</div>','<div className="actions">{chatButton}{reload}</div>{exchange(selected)}')
 $market=$market.Replace("</form>:route==='messages'?<>","</form>:route==='messages'?<>{exchange()}")
 foreach($marker in 'import Exchanges','{exchange()}','{exchange(selected)}','api/studio?resource=market'){
  if(!$market.Contains($marker)){throw 'App Studio market mismatch'}
 }
 $changes=@{'app/page.tsx'=$app;'components/market.tsx'=$market}
 foreach($file in 'components/menu-panel.tsx','lib/wanted-guide.ts','components/exchanges.tsx'){$changes[$file]=Get-Content $file -Raw}
 foreach($entry in $src.Entries){
  if($changes.ContainsKey($entry.FullName) -or $entry.FullName -match '(?i)\.sql$'){continue}
  $a=$entry.Open()
  $b=$out.CreateEntry($entry.FullName).Open()
  try{$a.CopyTo($b)}finally{$a.Dispose();$b.Dispose()}
 }
 foreach($key in $changes.Keys){
  $text=$changes[$key]
  if($text -match 'sb_secret_|PRIVATE KEY|service_role|postgres(ql)?://|gh[pousr]_[a-zA-Z0-9]{24,}|process\.env\.(?!NEXT_PUBLIC_)'){throw "Review $key"}
  $writer=[IO.StreamWriter]::new($out.CreateEntry($key).Open())
  try{$writer.Write($text)}finally{$writer.Dispose()}
 }
}finally{$src.Dispose();$out.Dispose()}
if($buffer.Length -gt 1000000){throw 'Size limit'}
$dest=[IO.File]::Open((Join-Path $pwd $OutputZip),'CreateNew')
try{$buffer.WriteTo($dest)}finally{$dest.Dispose();$buffer.Dispose()}
Get-FileHash -LiteralPath $OutputZip
