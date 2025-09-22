const { ethers } = require("hardhat");

async function main() {
  const deployment = require("../../eco-cart-conscious-code/public/contract/ProductVerifier.json");
  const ProductVerifier = await ethers.getContractFactory("ProductVerifier");
  const contract = ProductVerifier.attach(deployment.address);

  // Example: Register product with id 'p02'
  const productId = "p02";
  const ecoHash = ethers.id("eco-report-for-p02");
  const tx = await contract.addProductHash(productId, ecoHash);
  await tx.wait();
  console.log(`Added hash for product ${productId}: ${ecoHash}`);
}

main().catch(console.error);
