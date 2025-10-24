# Installation Guide - JITU Staking DApp

## Quick Start

Follow these commands to get your application running:

### Step 1: Install Dependencies

Run this command in the project directory to install all required packages:

```bash
npm install
```

This will install (all LATEST versions):
- React 19.0.0
- Vite 6.0.7
- Ethers.js 6.13.4
- React Toastify 11.0.2
- React Icons 5.4.0
- Tailwind CSS 4.1.6
- And all other dependencies

### Step 2: Start Development Server

```bash
npm run dev
```

The application will start at `http://localhost:3000` and will automatically open in your browser.

## Alternative Installation (If npm install doesn't work)

If you encounter any issues with `npm install`, try these steps:

### Clean Installation

```bash
# Remove node_modules and package-lock.json
rm -rf node_modules package-lock.json

# Clear npm cache
npm cache clean --force

# Install dependencies
npm install
```

### Using Yarn (Alternative Package Manager)

```bash
# Install yarn globally if you don't have it
npm install -g yarn

# Install dependencies with yarn
yarn install

# Start development server with yarn
yarn dev
```

## Project Structure Created

```
jitu-staking/
├── node_modules/              # Dependencies (created after npm install)
├── public/                    # Public assets
├── src/
│   ├── components/           # React components
│   │   ├── BondStaking.jsx
│   │   ├── Community.jsx
│   │   ├── NormalStaking.jsx
│   │   ├── StakeCard.jsx
│   │   ├── Turbine.jsx
│   │   └── WalletConnect.jsx
│   ├── contexts/             # Context providers
│   │   └── WalletContext.jsx
│   ├── hooks/                # Custom React hooks
│   │   ├── useBondStaking.js
│   │   ├── useCommunity.js
│   │   ├── useContract.js
│   │   ├── useNormalStaking.js
│   │   ├── useToken.js
│   │   └── useTurbine.js
│   ├── utils/                # Utility functions
│   │   ├── helpers.js
│   │   └── web3.js
│   ├── contracts/            # Smart contract ABIs
│   │   ├── config.js
│   │   ├── bondStakingMonth1ABI.js
│   │   ├── bondStakingMonth2ABI.js
│   │   ├── bondStakingMonth6ABI.js
│   │   ├── bondStakingMonth12ABI.js
│   │   ├── communityABI.js
│   │   ├── normalStakingABI.js
│   │   ├── tokenABI.js
│   │   └── turbineABI.js
│   ├── App.jsx               # Main app component
│   ├── main.jsx              # Entry point
│   └── index.css             # Global styles
├── index.html                # HTML template
├── package.json              # Dependencies & scripts
├── vite.config.js           # Vite configuration
├── tailwind.config.js       # Tailwind CSS config
├── postcss.config.js        # PostCSS config
├── .gitignore               # Git ignore rules
├── README.md                # Project documentation
└── INSTALLATION.md          # This file

```

## Available Scripts

After installation, you can use these commands:

```bash
# Start development server (with hot reload)
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

## Configuration

### No Additional Configuration Needed! 🎉

The app works out of the box with MetaMask and any injected Web3 wallet. No API keys, project IDs, or external services required!

### Network Configuration

The app is pre-configured for **BSC Testnet**:
- Chain ID: 97
- RPC URL: https://data-seed-prebsc-1-s1.binance.org:8545/

To change networks, edit `src/utils/web3.js`

### Contract Addresses

All contract addresses are in `src/contracts/config.js`. Update these if you deploy new contracts.

## Testing the Application

### 1. Connect Wallet

- Click "Connect Wallet" button
- Approve connection in MetaMask/WalletConnect
- Make sure you're on BSC Testnet

### 2. Get Test BNB

Visit BSC Testnet Faucet to get test BNB for gas:
- https://testnet.bnbchain.org/faucet-smart

### 3. Get Test Tokens

You'll need test tokens from your token contract to stake.

### 4. Test Features

- **Bond Staking**: Stake tokens with lock periods
- **Flexible Staking**: Stake/unstake anytime
- **Community**: Join with referrer and earn rewards
- **Turbine**: Withdraw accumulated rewards

## Troubleshooting

### Port Already in Use

If port 3000 is in use:

```bash
# Kill process on port 3000
lsof -ti:3000 | xargs kill -9

# Or change port in vite.config.js
```

### Module Not Found Errors

```bash
# Clear cache and reinstall
rm -rf node_modules package-lock.json
npm install
```

### Build Errors

```bash
# Clear build cache
rm -rf dist .vite

# Rebuild
npm run build
```

### Wallet Connection Issues

1. Refresh the page
2. Disconnect wallet from MetaMask settings
3. Clear browser cache
4. Try different browser

### Transaction Failures

1. Ensure you're on BSC Testnet
2. Check you have enough BNB for gas
3. Verify token balance
4. Check contract addresses in config

## Browser Requirements

- Chrome/Brave (recommended)
- Firefox
- Edge
- Safari (limited support)

MetaMask extension or any Web3-compatible wallet required.

## Next Steps

1. **Install dependencies** with `npm install`
2. **Start the app** with `npm run dev`
3. **Open browser** at http://localhost:3000
4. **Connect wallet** and start using the DApp!

## Support

If you encounter any issues:
1. Check the console for errors
2. Verify all dependencies installed correctly
3. Ensure you're using Node.js v16 or higher
4. Check network connection

## Production Deployment

### Build for Production

```bash
npm run build
```

This creates a `dist/` folder with optimized files.

### Deploy to Hosting

Upload the `dist/` folder to:
- Vercel
- Netlify
- GitHub Pages
- AWS S3
- Any static hosting service

### No Environment Variables Needed

The app works directly with browser wallets - no configuration required!

---

**That's it! Your JITU Staking DApp is ready to use!** 🚀

