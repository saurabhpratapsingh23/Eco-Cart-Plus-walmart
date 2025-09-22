const fs = require('fs');
const path = require('path');
const { ethers } = require("hardhat");

async function main() {
  const ProductVerifier = await ethers.getContractFactory("ProductVerifier");
  const productVerifier = await ProductVerifier.deploy();
  await productVerifier.waitForDeployment();
  const address = productVerifier.target;
  console.log("ProductVerifier deployed to:", address);

  // Write address to a JSON file for the frontend
  const deployment = { address };
  const outDir = path.resolve(__dirname, '../../eco-cart-conscious-code/public/contract');
  fs.mkdirSync(outDir, { recursive: true });
  fs.writeFileSync(
    path.join(outDir, 'ProductVerifier.json'),
    JSON.stringify(deployment, null, 2)
  );
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});



