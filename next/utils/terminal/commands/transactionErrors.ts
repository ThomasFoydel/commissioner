export const getTransactionErrorMessage = (
  error: unknown,
  fallback: string,
  rejectedMessage = 'user rejected transaction in metamask'
) => {
  const code = (error as { code?: number | string })?.code

  if (code === 4001 || code === 'ACTION_REJECTED') return rejectedMessage

  const message = error instanceof Error ? error.message : String(error)

  if (/insufficient funds/i.test(message)) {
    return `${fallback}: insufficient ETH for amount and gas`
  }

  return `${fallback}: ${message}`
}
