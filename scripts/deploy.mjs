import { spawn, spawnSync } from 'node:child_process'
import { existsSync, readFileSync } from 'node:fs'
import { homedir } from 'node:os'
import { join } from 'node:path'
import { createInterface } from 'node:readline'

const DEVICE_NAME = 'tv'
const REMOTE_DIRECTORY = '/media/developer/temp'
const INSTALL_SERVICE = 'luna://com.webos.appInstallService/dev/install'
const INSTALL_TIMEOUT_MS = 60_000

function fail(message) {
  console.error(message)
  process.exit(1)
}

function readDevice() {
  const configRoot = process.platform === 'win32' ? process.env.APPDATA : homedir()
  const devicesFile = join(configRoot, '.webos', 'tv', 'novacom-devices.json')
  if (!existsSync(devicesFile)) fail('Nenhuma TV cadastrada. Rode: npx ares-setup-device')

  const device = JSON.parse(readFileSync(devicesFile, 'utf8')).find(({ name }) => name === DEVICE_NAME)
  if (!device) fail(`TV "${DEVICE_NAME}" não cadastrada. Rode: npx ares-setup-device`)
  if (!device.privateKey?.openSsh) fail(`A TV "${DEVICE_NAME}" está cadastrada sem chave SSH.`)
  return device
}

function sshArguments({ host, port, username, privateKey }, command) {
  const keyFile = join(homedir(), '.ssh', privateKey.openSsh)
  const options = ['IdentitiesOnly=yes', 'ConnectTimeout=10', 'StrictHostKeyChecking=accept-new', 'LogLevel=ERROR']
  return ['-i', keyFile, '-p', String(port), ...options.flatMap((option) => ['-o', option]), `${username}@${host}`, command]
}

function runOnDevice(device, command, input) {
  const result = spawnSync('ssh', sshArguments(device, command), { input, stdio: ['pipe', 'inherit', 'inherit'] })
  if (result.error) fail(`Não foi possível executar o ssh: ${result.error.message}`)
  return result.status === 0
}

function installOnDevice(device, remotePackage) {
  const payload = JSON.stringify({ id: 'com.ares.defaultName', ipkUrl: remotePackage, subscribe: true })
  const command = `/usr/bin/luna-send-pub -w ${INSTALL_TIMEOUT_MS} -i '${INSTALL_SERVICE}' '${payload}'`
  const connection = spawn('ssh', sshArguments(device, command), { stdio: ['pipe', 'pipe', 'inherit'] })

  return new Promise((resolve) => {
    const finish = (error) => {
      clearTimeout(timer)
      connection.kill()
      resolve(error)
    }
    const timer = setTimeout(() => finish('a TV não respondeu a tempo'), INSTALL_TIMEOUT_MS)

    connection.on('error', (error) => finish(error.message))
    connection.on('close', () => finish('a conexão terminou antes da confirmação da TV'))
    createInterface({ input: connection.stdout }).on('line', (line) => {
      if (!line.startsWith('{')) return

      const { returnValue, errorText, details } = JSON.parse(line)
      if (returnValue === false) return finish(errorText ?? 'a TV recusou o pedido')
      if (/failed/i.test(details?.state)) return finish(details.reason ?? details.state)
      if (/^installed$/i.test(details?.state)) finish(null)
    })
  })
}

const { id, version } = JSON.parse(readFileSync('dist/appinfo.json', 'utf8'))
const packageName = `${id}_${version}_all.ipk`
const remotePackage = `${REMOTE_DIRECTORY}/${packageName}`
const device = readDevice()

console.log(`Enviando ${packageName} para ${device.host}...`)
const uploaded = runOnDevice(
  device,
  `mkdir -p ${REMOTE_DIRECTORY} && cat > ${remotePackage}`,
  readFileSync(join('out', packageName)),
)
if (!uploaded) fail('Falha ao enviar o pacote para a TV.')

console.log('Instalando...')
const installError = await installOnDevice(device, remotePackage)
if (!runOnDevice(device, `rm -f ${remotePackage}`)) console.warn('Não foi possível apagar o pacote temporário da TV.')
if (installError) fail(`Falha na instalação: ${installError}`)

console.log('Instalado.')
