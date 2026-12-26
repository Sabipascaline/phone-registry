// Frontend: connects MetaMask and calls the smart contract
const CONTRACT = "0x507Bd735F7f1525abFF649cdBed5508360ed1611";
const ABI = [
  "function setDealer(address dealer, bool allowed)",
  "function registerPhone(bytes32 imeiHash, address owner)",
  "function transferPhone(bytes32 imeiHash, address newOwner)",
  "function setStolen(bytes32 imeiHash, bool stolen)",
];
let signer, registry;

const $ = (id) => document.getElementById(id);
const show = (text) => ($("status").textContent = text);

// Turns an IMEI into the hash stored on the blockchain
function hashImei(id) {
  const imei = $(id).value.trim();
  if (!/^\d{15}$/.test(imei)) throw new Error("IMEI must be 15 digits");
  return ethers.id(imei);
}

async function connect() {
  if (!window.ethereum) throw new Error("Install MetaMask first");
  await ethereum.request({ method: "eth_requestAccounts" });
  await ethereum.request({ method: "wallet_switchEthereumChain", params: [{ chainId: "0xaa36a7" }] }); // Sepolia
  signer = await new ethers.BrowserProvider(ethereum).getSigner();
  registry = new ethers.Contract(CONTRACT, ABI, signer);
  $("account").textContent = "Connected: " + signer.address;
}

// Sends a transaction and waits until it is mined
async function send(action) {
  if (!registry) await connect();
  show("Confirm in MetaMask...");
  const tx = await action();
  show("Waiting for confirmation...\n" + tx.hash);
  await tx.wait();
  show("Success. Transaction:\n" + tx.hash);
  return tx.hash;
}

async function check() {
  const res = await fetch("/api/phones/" + hashImei("imei"));
  const p = await res.json();
  if (!res.ok) throw new Error(p.error);
  if (!p.registered) return show("Not registered");
  show(`${p.isStolen ? "REPORTED STOLEN" : "Not reported stolen"}\nOwner: ${p.owner}\n${p.description}`);
}

async function register() {
  const hash = hashImei("regImei");
  const description = $("description").value.trim();
  const txHash = await send(() => registry.registerPhone(hash, $("owner").value.trim()));
  const signature = await signer.signMessage(`${hash}:${description}`);
  const res = await fetch("/api/phones", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ hash, description, signature }),
  });
  show((res.ok ? "Registered and saved. Transaction:\n" : "Registered, but description not saved:\n") + txHash);
}

// Connects a button to a function and shows any error
function on(id, fn) {
  $(id).onclick = async () => {
    try {
      await fn();
    } catch (e) {
      show("Error: " + (e.reason || e.shortMessage || e.message));
    }
  };
}

on("connect", connect);
on("check", check);
on("register", register);
on("approve", () => send(() => registry.setDealer($("dealer").value.trim(), true)));
on("transfer", () => send(() => registry.transferPhone(hashImei("imei"), $("newOwner").value.trim())));
on("stolen", () => send(() => registry.setStolen(hashImei("imei"), true)));
on("recovered", () => send(() => registry.setStolen(hashImei("imei"), false)));

window.ethereum?.on("accountsChanged", () => location.reload());