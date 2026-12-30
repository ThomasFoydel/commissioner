# Commissioner

Commissioner is a decentralized platform for commissioning, submitting, and evaluating written content. Users create commissions with rewards, submit entries, contribute rewards, and vote for entries they find valuable.

**Live application:** [commissioner.vercel.app](https://commissioner.vercel.app/)

<a href="https://commissioner.vercel.app/">
  <img src="./next/public/preview.png" alt="Commissioner application preview">
</a>

## Features

- Create writing commissions with an initial reward and minimum duration.
- Submit entries to open commissions.
- Contribute additional rewards to commissions.
- Vote for entries using cryptocurrency.
- Distribute rewards to winning entry authors through the commission contract.
- Tip winning authors.
- Browse user profiles, commissions, entries, and voting activity.
- Store commission prompts and entry content on IPFS, with their content identifiers recorded on-chain.
- Query indexed blockchain activity through a GraphQL subgraph.
- Navigate and interact with the application through its terminal interface.

## Technology

| Layer                | Technologies                 |
| -------------------- | ---------------------------- |
| Frontend             | Next.js, React, TypeScript   |
| Smart contracts      | Solidity, Truffle, ethers.js |
| Blockchain           | Ethereum Sepolia             |
| Content storage      | IPFS, Filebase               |
| Indexing and queries | The Graph, GraphQL, Goldsky  |
| Deployment           | Vercel, Goldsky              |

## Repository structure

    .
    ├── blockchain/     # Solidity contracts, Truffle configuration, and tests
    ├── next/           # Next.js frontend and API routes
    └── subgraph/       # GraphQL schema, mappings, and configuration

## Prerequisites

- Node.js and Corepack
- Yarn
- MetaMask or another compatible Ethereum wallet
- An Ethereum Sepolia RPC endpoint for blockchain development
- A Filebase API token for IPFS uploads
- A funded Sepolia account for deploying contracts or submitting transactions

## Getting started

Install dependencies:

    corepack yarn install
    corepack yarn --cwd next install
    corepack yarn --cwd blockchain install
    corepack yarn --cwd subgraph install

### Environment variables

Create `next/.env`:

    FILEBASE_TOKEN=your_filebase_token

Create `blockchain/.env` for Sepolia contract deployment:

    SEPOLIA_RPC_URL=your_sepolia_rpc_url
    PRIVATE_KEY=your_deployment_wallet_private_key

These files contain secrets. Do not commit them or expose private keys in frontend code.

The frontend uses the Filebase token for server-side IPFS uploads. The blockchain configuration requires both Sepolia variables when using the Sepolia network.

### Run the frontend

From the repository root:

    corepack yarn dev

The development server runs at [http://localhost:3000](http://localhost:3000).

### Build and run in production mode

    NODE_OPTIONS=--no-experimental-require-module corepack yarn build
    corepack yarn start

## Development commands

Run commands from the repository root unless otherwise specified.

| Command                      | Description                                   |
| ---------------------------- | --------------------------------------------- |
| `corepack yarn dev`          | Start the frontend development server         |
| `corepack yarn build`        | Build the frontend                            |
| `corepack yarn start`        | Start the production frontend server          |
| `corepack yarn lint`         | Run frontend and repository lint checks       |
| `corepack yarn format`       | Format project files                          |
| `corepack yarn format:check` | Check formatting                              |
| `corepack yarn test`         | Run blockchain tests                          |
| `corepack yarn compile`      | Compile contracts and update the frontend ABI |
| `corepack yarn gcodegen`     | Generate subgraph types                       |
| `corepack yarn gbuild`       | Build the subgraph                            |

## Smart contracts

The contracts live in `blockchain/`. Compile them with:

    corepack yarn compile

Run contract tests with:

    corepack yarn test

The Truffle configuration uses Solidity 0.8.4 and targets Sepolia (chain ID `11155111`).

## Subgraph

The subgraph lives in `subgraph/`. Generate types and build it with:

    corepack yarn gcodegen
    corepack yarn gbuild

Deployment is configured through the Goldsky CLI. The subgraph package includes a deployment script and requires the appropriate Goldsky CLI installation and account access.

## Contributing

1. Create a feature branch.
2. Make focused changes and add or update tests where appropriate.
3. Run the relevant lint, formatting, type-checking, build, and test commands.
4. Open a pull request for review.

Do not commit secrets, credentials, or local environment files.

## License

The root project is licensed under the MIT License.
