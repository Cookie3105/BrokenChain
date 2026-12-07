# BrokenChain - crea le reti del laboratorio e la VM OPNsense in VirtualBox (Windows).
# Uso (PowerShell, dalla cartella lab\rete):
#   .\crea-lab.ps1 -Azione reti
#   .\crea-lab.ps1 -Azione opnsense -Iso C:\iso\OPNsense-dvd-amd64.iso
#   .\crea-lab.ps1 -Azione collega -Vm "kali-linux-2026.4-virtualbox-amd64" -Segmento internet
# Nessuna scheda di rete usa NAT o bridge: il laboratorio non esce mai su Internet o sulla LAN.
param(
    [Parameter(Mandatory)][ValidateSet('reti', 'opnsense', 'collega')][string]$Azione,
    [string]$Iso,
    [string]$Vm,
    [ValidateSet('internet', 'finedu', 'gestiopro', 'petronova-it', 'petronova-ot', 'soc')][string]$Segmento
)
$ErrorActionPreference = 'Stop'
$VBox = Join-Path $env:ProgramFiles 'Oracle\VirtualBox\VBoxManage.exe'
if (-not (Test-Path $VBox)) { throw "VBoxManage non trovato in $VBox" }
function vbox { & $VBox @args; if ($LASTEXITCODE -ne 0) { throw "VBoxManage $args fallito" } }

# Il segmento SOC e' l'unico host-only: il PC Windows ci sta come postazione dell'analista.
$SocIp = '10.10.50.1'
function Get-SocAdapter {
    $lista = & $VBox list hostonlyifs | Out-String
    foreach ($blocco in $lista -split "(\r?\n){2,}") {
        if ($blocco -match "IPAddress:\s+$([regex]::Escape($SocIp))\s" -and $blocco -match 'Name:\s+(.+)') { return $Matches[1].Trim() }
    }
}

switch ($Azione) {
    'reti' {
        if (Get-SocAdapter) { Write-Host "Rete SOC gia' presente: $(Get-SocAdapter)"; break }
        $out = & $VBox hostonlyif create | Out-String
        if ($out -notmatch "Interface '(.+)' was successfully created") { throw "Creazione host-only fallita: $out" }
        $nome = $Matches[1]
        vbox hostonlyif ipconfig $nome --ip $SocIp --netmask 255.255.255.0
        # Niente DHCP di VirtualBox sul segmento SOC: gli indirizzi sono fissi.
        & $VBox dhcpserver remove --interface=$nome 2>$null
        Write-Host "Rete SOC creata: $nome ($SocIp/24)."
        Write-Host 'Le reti interne (bc-internet, bc-finedu, ...) non vanno create: VirtualBox le crea quando una VM le usa.'
    }
    'opnsense' {
        if (-not $Iso -or -not (Test-Path $Iso)) { throw 'Serve -Iso con il percorso della ISO OPNsense (immagine dvd, amd64)' }
        $soc = Get-SocAdapter
        if (-not $soc) { throw 'Prima esegui: .\crea-lab.ps1 -Azione reti' }
        $nome = 'bc-opnsense'
        $disco = Join-Path ([Environment]::GetFolderPath('MyDocuments')) "BrokenChain\$nome.vdi"
        vbox createvm --name $nome --ostype FreeBSD_64 --register
        # Ordine delle schede = ordine delle interfacce em0..em5 in OPNsense.
        vbox modifyvm $nome --memory 1024 --cpus 1 --audio-enabled off `
            --nic1 hostonly --host-only-adapter1 $soc `
            --nic2 intnet --intnet2 bc-internet `
            --nic3 intnet --intnet3 bc-finedu `
            --nic4 intnet --intnet4 bc-gestiopro `
            --nic5 intnet --intnet5 bc-petronova-it `
            --nic6 intnet --intnet6 bc-petronova-ot
        vbox createmedium disk --filename $disco --size 20480
        vbox storagectl $nome --name SATA --add sata --portcount 2
        vbox storageattach $nome --storagectl SATA --port 0 --device 0 --type hdd --medium $disco
        vbox storageattach $nome --storagectl SATA --port 1 --device 0 --type dvddrive --medium $Iso
        Write-Host "VM $nome creata. Avviala e segui docs/laboratorio/rete.md, sezione OPNsense."
    }
    'collega' {
        if (-not $Vm -or -not $Segmento) { throw 'Servono -Vm e -Segmento' }
        if ($Segmento -eq 'soc') {
            $soc = Get-SocAdapter
            if (-not $soc) { throw 'Prima esegui: .\crea-lab.ps1 -Azione reti' }
            vbox modifyvm $Vm --nic1 hostonly --host-only-adapter1 $soc
        } else {
            vbox modifyvm $Vm --nic1 intnet --intnet1 "bc-$Segmento"
        }
        # Le altre schede vengono spente: una VM sta in un solo segmento.
        2..8 | ForEach-Object { vbox modifyvm $Vm "--nic$_" none }
        Write-Host "$Vm collegata al segmento $Segmento (VM spenta richiesta)."
    }
}
