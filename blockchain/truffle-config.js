require('dotenv').config({ path: __dirname + '/.env' })
const HDWalletProvider = require('@truffle/hdwallet-provider')

module.exports = {
  mocha: { reporter: 'eth-gas-reporter' },
  compilers: { solc: { version: '0.8.4' } },
  networks: {
    sepolia: {
      provider: () => {
        if (!process.env.SEPOLIA_RPC_URL || !process.env.PRIVATE_KEY) {
          throw new Error('Set SEPOLIA_RPC_URL and PRIVATE_KEY in blockchain/.env')
        }
        return new HDWalletProvider({
          privateKeys: [process.env.PRIVATE_KEY],
          providerOrUrl: process.env.SEPOLIA_RPC_URL,
        })
      },
      network_id: 11155111,
      confirmations: 2,
      timeoutBlocks: 200,
      skipDryRun: true,
    },
  },
  db: { enabled: false },
}
