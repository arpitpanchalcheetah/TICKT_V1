const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("TicketNFT", function () {
  let TicketNFT, contract;
  let backend, user1, user2;

  beforeEach(async function () {
    [backend, user1, user2] = await ethers.getSigners();
    TicketNFT = await ethers.getContractFactory("TicketNFT");
    contract = await TicketNFT.deploy(backend.address);
    await contract.waitForDeployment();
  });

  it("allows backend to mint a ticket", async function () {
    const tx = await contract
      .connect(backend)
      .mintTicket(user1.address, "ticket-1");

    const receipt = await tx.wait();
    const tokenId = receipt.logs[0].args.tokenId;

    expect(await contract.ownerOf(tokenId)).to.equal(user1.address);
  });

  it("prevents non-backend from minting", async function () {
    await expect(
      contract.connect(user1).mintTicket(user1.address, "ticket-1")
    ).to.be.revertedWith("Only backend allowed");
  });

  it("prevents transfer of invalidated ticket", async function () {
    const tx = await contract
      .connect(backend)
      .mintTicket(user1.address, "ticket-1");

    const receipt = await tx.wait();
    const tokenId = receipt.logs[0].args.tokenId;

    await contract.connect(backend).invalidateTicket(tokenId);

    await expect(
      contract
        .connect(backend)
        .transferTicket(user1.address, user2.address, tokenId)
    ).to.be.revertedWith("Ticket invalidated");
  });

  it("returns correct validity state", async function () {
    const tx = await contract
      .connect(backend)
      .mintTicket(user1.address, "ticket-1");

    const receipt = await tx.wait();
    const tokenId = receipt.logs[0].args.tokenId;

    expect(await contract.isValid(tokenId)).to.equal(true);

    await contract.connect(backend).invalidateTicket(tokenId);

    expect(await contract.isValid(tokenId)).to.equal(false);
  });

    it("allows backend to transfer ticket on resale", async function () {
  const tx = await contract
    .connect(backend)
    .mintTicket(user1.address, "ticket-1");

  const receipt = await tx.wait();
  const tokenId = receipt.logs[0].args.tokenId;

  await contract
    .connect(backend)
    .resaleTransfer(user1.address, user2.address, tokenId);

  expect(await contract.ownerOf(tokenId)).to.equal(user2.address);
  });

});
