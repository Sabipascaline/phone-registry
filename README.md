# Phone Ownership Registry

A decentralized application for checking who owns a second-hand phone and whether it has been reported stolen.

**Author:** Sabine UFITNEMA (BTI-20250322)

## Problem

Buyers of second-hand phones cannot easily tell whether the seller is the real owner or whether the phone is stolen.

## How it works

* The admin approves dealers.
* A dealer registers a phone to its buyer.
* Only the owner can transfer it, report it stolen or mark it recovered.
* A stolen phone cannot be transferred.
* Anyone can check a phone without a wallet.

The IMEI is hashed before it goes on-chain. Phone descriptions are stored off-chain by the backend.

## Technologies

Solidity 0.8.24, Hardhat 2, ethers.js 6, Node.js with Express, HTML and JavaScript, MetaMask, Sepolia testnet.

## Run it

```
npm install
npx hardhat test
node server.js
```

Open http://localhost:3000 in a browser with MetaMask set to Sepolia.

To redeploy, put `PRIVATE\_KEY=...` in a `.env` file and run `npx hardhat run scripts/deploy.js --network sepolia`, then update the contract address in `server.js` and `public/app.js`.

## Deployment (Sepolia)

* Contract: `0x507Bd735F7f1525abFF649cdBed5508360ed1611`
* Deployment transaction: `0xe8f40c7b3f32b0acd359f2c521319d4f68d7ed0f341a8b499af15eba06ee47ae`

## Limitations

* A 15-digit IMEI can be guessed from its hash by trying many numbers.
* The system trusts approved dealers to register phones honestly.
* Descriptions are kept in a local file on one server.

## AI assistance

An AI assistant (Claude, by Anthropic) was used to write the initial smart contract, tests, website, backend and this README, and to help with errors. I set up, deployed and tested the application myself.

