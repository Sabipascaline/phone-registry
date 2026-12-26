const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("PhoneRegistry", function () {
  let registry, admin, dealer, alice, bob;
  const imei = ethers.id("356938035643809"); // hash of a sample IMEI

  // Runs before every test: fresh contract with one approved dealer
  beforeEach(async function () {
    [admin, dealer, alice, bob] = await ethers.getSigners();
    registry = await ethers.deployContract("PhoneRegistry");
    await registry.setDealer(dealer.address, true);
  });

  const register = () => registry.connect(dealer).registerPhone(imei, alice.address);

  it("lets only the admin approve dealers", async function () {
    await expect(registry.connect(bob).setDealer(bob.address, true)).to.be.revertedWith("Only admin");
  });

  it("lets a dealer register a phone", async function () {
    await expect(register()).to.emit(registry, "PhoneRegistered").withArgs(imei, alice.address);
    expect((await registry.getPhone(imei)).owner).to.equal(alice.address);
  });

  it("blocks registration by non-dealers", async function () {
    await expect(registry.connect(bob).registerPhone(imei, bob.address)).to.be.revertedWith("Only dealers");
  });

  it("blocks registering the same phone twice", async function () {
    await register();
    await expect(register()).to.be.revertedWith("Already registered");
  });

  it("lets the owner transfer the phone", async function () {
    await register();
    await registry.connect(alice).transferPhone(imei, bob.address);
    expect((await registry.getPhone(imei)).owner).to.equal(bob.address);
  });

  it("blocks transfer by someone who is not the owner", async function () {
    await register();
    await expect(registry.connect(bob).transferPhone(imei, bob.address)).to.be.revertedWith("Not the phone owner");
  });

  it("blocks transfer of a stolen phone until it is recovered", async function () {
    await register();
    await registry.connect(alice).setStolen(imei, true);
    await expect(registry.connect(alice).transferPhone(imei, bob.address)).to.be.revertedWith("Phone reported stolen");

    await registry.connect(alice).setStolen(imei, false);
    await registry.connect(alice).transferPhone(imei, bob.address);
    expect((await registry.getPhone(imei)).owner).to.equal(bob.address);
  });
});