const fs = require('fs')
const factoryPath = './build/contracts/Factory.json'
const factoryBuf = fs.readFileSync(factoryPath)
const factoryJSON = JSON.parse(factoryBuf)
const factoryAbi = factoryJSON.abi
const factoryString = JSON.stringify(factoryAbi)
fs.mkdirSync('../next/utils/ethers/ABIs/', { recursive: true })
fs.writeFileSync('../next/utils/ethers/ABIs/factoryABI.json', factoryString, { recursive: true })
console.log('\n\nNew factory contract ABI successfully written to utils directory.')

const commissionPath = './build/contracts/Commission.json'
const commissionBuf = fs.readFileSync(commissionPath)
const commissionJSON = JSON.parse(commissionBuf)
const commissionAbi = commissionJSON.abi
const commissionString = JSON.stringify(commissionAbi)
fs.writeFileSync('../next/utils/ethers/ABIs/commissionABI.json', commissionString, {
  recursive: true,
})
console.log('\nNew commission contract ABI successfully written to utils directory.\n')
