# JITU Staking DApp

A complete React.js staking decentralized application (DApp) with WalletConnect integration for Binance Smart Chain (BSC) Testnet.

## Features

- **Bond Staking**: Lock tokens for 1, 2, 6, or 12 months with different APY rates
- **Flexible Staking**: Stake and unstake anytime without lock periods
- **Community System**: Referral program with rank and title rewards
- **Turbine Rewards**: Centralized reward distribution system
- **Wallet Integration**: Support for MetaMask and WalletConnect
- **Responsive Design**: Mobile-friendly UI with dark mode support

## Tech Stack

- React 19 (Latest)
- Vite 6 (Latest)
- Ethers.js v6
- MetaMask / Injected Web3 Provider
- Tailwind CSS 4 (Latest)
- React Toastify 11

## Getting Started

### Prerequisites

- Node.js (v16 or higher)
- npm or yarn
- MetaMask or WalletConnect compatible wallet

### Installation

1. **Install dependencies:**

```bash
npm install
```

2. **No additional configuration needed!**

The app uses MetaMask and other injected Web3 providers directly. No API keys or project IDs required.

3. **Start development server:**

```bash
npm run dev
```

The app will be available at `http://localhost:3000`

### Build for Production

```bash
npm run build
```

### Preview Production Build

```bash
npm run preview
```

## Smart Contracts

The DApp interacts with the following smart contracts on BSC Testnet:

- **Bond Staking Contracts** (1, 2, 6, 12 months)
- **Normal Staking Contract**
- **Community Contract**
- **Turbine Contract**
- **Token Contract**

All contract addresses are configured in `src/contracts/config.js`

## Project Structure

```
src/
├── components/          # React components
│   ├── WalletConnect.jsx
│   ├── BondStaking.jsx
│   ├── NormalStaking.jsx
│   ├── Community.jsx
│   ├── Turbine.jsx
│   └── StakeCard.jsx
├── contexts/           # React contexts
│   └── WalletContext.jsx
├── hooks/              # Custom React hooks
│   ├── useContract.js
│   ├── useToken.js
│   ├── useBondStaking.js
│   ├── useNormalStaking.js
│   ├── useCommunity.js
│   └── useTurbine.js
├── utils/              # Utility functions
│   ├── web3.js
│   └── helpers.js
├── contracts/          # Smart contract ABIs and config
│   ├── config.js
│   └── *ABI.js files
├── App.jsx            # Main application component
├── main.jsx           # Application entry point
└── index.css          # Global styles
```

## Features Guide

### Bond Staking

- Select lock period (1, 2, 6, or 12 months)
- Stake tokens with automatic approval
- View all active stakes with countdown timers
- Unstake after lock period expires
- Claim rewards anytime

### Flexible Staking

- Stake tokens without lock period
- Unstake anytime without penalties
- Earn rewards based on staking duration
- Flexible capital management

### Community & Referrals

- Join with referrer address
- Generate personal referral link
- Track direct and team referrals
- Earn rank and title rewards
- View team statistics

### Turbine Rewards

- View total claimed rewards
- Withdraw pending rewards
- Track withdrawal history
- Automatic reward accumulation

## Network Configuration

**BSC Testnet:**
- Chain ID: 97
- RPC URL: https://data-seed-prebsc-1-s1.binance.org:8545/
- Block Explorer: https://testnet.bscscan.com

The app will automatically prompt to switch networks if connected to the wrong chain.

## Key Features

### Wallet Connection
- Supports MetaMask and any injected Web3 wallet
- Automatic network detection and switching
- Auto-reconnect on page refresh
- No external dependencies or API keys needed

### Transaction Management
- Automatic token approval checks
- Transaction confirmation notifications
- Error handling with user-friendly messages
- Loading states for all operations

### UI/UX
- Responsive design for all screen sizes
- Dark mode support
- Real-time balance updates
- Auto-refresh every 30 seconds
- Toast notifications
- Loading spinners and skeleton loaders

## Development

### Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build

### Customization

1. **Update Contract Addresses:**
   Edit `src/contracts/config.js`

2. **Change Network:**
   Edit `src/utils/web3.js` (BSC_TESTNET constant)

3. **Customize Styles:**
   Edit `tailwind.config.js` for theme colors
   Edit `src/index.css` for global styles

4. **Add New Features:**
   Create new components in `src/components/`
   Create new hooks in `src/hooks/`

## Troubleshooting

### MetaMask Connection Issues
- Clear browser cache
- Reset MetaMask account
- Ensure BSC Testnet is added to MetaMask
- Try refreshing the page

### Transaction Failures
- Check token balance
- Ensure sufficient BNB for gas
- Verify contract addresses
- Check network connection
- Try increasing gas limit in MetaMask

## Security Notes

- Never share your private keys
- Always verify contract addresses
- Test on testnet before mainnet
- Use hardware wallets for large amounts
- Double-check transaction details

## License

MIT

## Support

For issues and questions:
- Open an issue on GitHub
- Check BSCScan for transaction details
- Verify contract interactions on block explorer

## Acknowledgments

- Binance Smart Chain
- Ethers.js
- WalletConnect
- React Community

