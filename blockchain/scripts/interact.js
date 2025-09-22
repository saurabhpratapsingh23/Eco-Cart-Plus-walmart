const { ethers } = require("hardhat");

const CONTRACT_ADDRESS = "0xe7f1725E7734CE288F8367e1Bb143E90bb3F0512";

async function main() {
  const [deployer] = await ethers.getSigners();
  const ProductVerifier = await ethers.getContractFactory("ProductVerifier");
  const contract = ProductVerifier.attach(CONTRACT_ADDRESS);

  // Test data
  const products = [
    { id: "prod-001", hash: ethers.id("eco-report-001") },
    { id: "prod-002", hash: ethers.id("eco-report-002") },
    { id: "prod-003", hash: ethers.id("eco-report-003") },
  ];

  // Add product hashes
  for (const p of products) {
    const tx = await contract.addProductHash(p.id, p.hash);
    await tx.wait();
    console.log(`Added: ${p.id} with hash ${p.hash}`);
  }

  // Verify product hashes
  for (const p of products) {
    const [ecoHash, timestamp] = await contract.verifyProduct(p.id);
    console.log(`Verified: ${p.id} => hash: ${ecoHash}, timestamp: ${timestamp}`);
  }
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
