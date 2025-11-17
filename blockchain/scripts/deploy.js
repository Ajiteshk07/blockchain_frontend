import hre from "hardhat";

async function main() {
  const [deployer] = await hre.ethers.getSigners();
  console.log("Deploying contracts with account:", deployer.address);

  const MilkCompliance = await hre.ethers.getContractFactory("MilkCompliance");
  const milk = await MilkCompliance.deploy();

  console.log("Waiting for deployment...");
  await milk.waitForDeployment(); // ✅ v6 replacement for deployed()

  console.log("MilkCompliance deployed to:", milk.target); // ✅ v6: use .target
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
