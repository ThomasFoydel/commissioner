const chains = {
  11155111: {
    factoryAddress: '0xcB798CD6D25488a157385f6f4ad52061BE3dB400',
  },
}

const getConfig = (chainId: number) =>
  chains[chainId as keyof typeof chains] || { factoryAddress: '' }

export default getConfig
