const { ethers } = require("hardhat");

async function main() {
  const registry = await ethers.deployContract("PhoneRegistry");
  await registry.waitForDeployment();
  console.log("Contract:", await registry.getAddress());
  console.log("Transaction:", registry.deploymentTransaction().hash);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});