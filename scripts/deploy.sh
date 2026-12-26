#!/usr/bin/env bash
set -euo pipefail

device_name='tv'
devices_file="$HOME/.webos/tv/novacom-devices.json"
remote_directory='/media/developer/temp'
install_service='luna://com.webos.appInstallService/dev/install'
install_timeout_seconds=60

fail() {
  echo "$1" >&2
  exit 1
}

read_device() {
  node -e '
    const [file, name] = process.argv.slice(1)
    const device = JSON.parse(require("fs").readFileSync(file, "utf8")).find((item) => item.name === name)
    if (!device?.privateKey?.openSsh) process.exit(1)
    console.log(device.host, device.port, device.username, device.privateKey.openSsh)
  ' "$devices_file" "$device_name"
}

[[ -f $devices_file ]] || fail 'Nenhuma TV cadastrada. Rode: npx ares-setup-device'
device=$(read_device) || fail "TV \"$device_name\" não cadastrada ou sem chave SSH. Rode: npx ares-setup-device"
read -r host port username key_name <<< "$device"

ssh_command=(
  ssh -i "$HOME/.ssh/$key_name" -p "$port"
  -o IdentitiesOnly=yes
  -o ConnectTimeout=10
  -o StrictHostKeyChecking=accept-new
  -o LogLevel=ERROR
  "$username@$host"
)

package_name=$(node -p 'const { id, version } = require("./dist/appinfo.json"); `${id}_${version}_all.ipk`')
remote_package="$remote_directory/$package_name"
payload="{\"id\":\"com.ares.defaultName\",\"ipkUrl\":\"$remote_package\",\"subscribe\":true}"

echo "Enviando $package_name para $host..."
"${ssh_command[@]}" "mkdir -p $remote_directory && cat > $remote_package" < "out/$package_name" \
  || fail 'Falha ao enviar o pacote para a TV.'

echo 'Instalando...'
coproc installer {
  exec timeout --foreground "$install_timeout_seconds" "${ssh_command[@]}" \
    "/usr/bin/luna-send-pub -w ${install_timeout_seconds}000 -i '$install_service' '$payload'"
}
installer_process=$installer_PID
exec {installer_output}<&"${installer[0]}"

final_status=$(grep -m1 -iE '"returnValue": *false|"state": *"(installed"|[^"]*failed)' <&"$installer_output" || true)
kill "$installer_process" 2>/dev/null || true

"${ssh_command[@]}" "rm -f $remote_package" < /dev/null || echo 'Não foi possível apagar o pacote temporário da TV.' >&2

[[ -n $final_status ]] || fail 'Falha na instalação: a TV não confirmou a tempo.'
grep -qiE '"state": *"installed"' <<< "$final_status" || fail "Falha na instalação: $final_status"

echo 'Instalado.'
