// Central configuration for creator support & direct VIP payments

export const MONETIZATION_CONFIG = {
  // Crypto Wallets for direct VIP payments (Zero KYC, No PAN)
  crypto: {
    solana: process.env.NEXT_PUBLIC_CRYPTO_SOL_ADDRESS || '9ps7yuj7hX2nKfi26PNte9uUWJEqRTUZ2XBY9yonsS5X',
    usdt_trc20: process.env.NEXT_PUBLIC_CRYPTO_USDT_ADDRESS || 'TXj7f87df67sf9sdf87sd98fsd78f6sdf8',
    bitcoin: process.env.NEXT_PUBLIC_CRYPTO_BTC_ADDRESS || 'bc1qxy2kgdygjrsqtzq2n0yrf2493p83kkfjhx0wlh',
    ethereum: process.env.NEXT_PUBLIC_CRYPTO_ETH_ADDRESS || '0x71C...YourEthAddress',
  },

  // Creator platforms
  kofiUrl: process.env.NEXT_PUBLIC_KOFI_URL || 'https://ko-fi.com',
}
