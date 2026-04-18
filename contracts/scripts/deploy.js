const hre = require("hardhat");

async function main() {
  const [backend] = await hre.ethers.getSigners();

  console.log("Deploying with backend address:", backend.address);

  const TicketNFT = await hre.ethers.getContractFactory("TicketNFT");
  const ticketNFT = await TicketNFT.deploy(backend.address);

  await ticketNFT.waitForDeployment();

  console.log("TicketNFT deployed to:", await ticketNFT.getAddress());
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
