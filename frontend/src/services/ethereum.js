
import { BrowserProvider, Contract } from "ethers";

const CONTRACT_ADDRESS = import.meta.env.VITE_CONTRACT_ADDRESS;

// Réseau sur lequel le contrat est déployé (Sepolia par défaut)
const CHAIN_ID = BigInt(import.meta.env.VITE_CHAIN_ID || 11155111);

const CONTRACT_ABI = [
    "function owner() view returns (address)",
    "function addPatient(string,string,string,string) returns (uint256)",
    "function addDocument(uint256,string)",
    "function getPatient(uint256) view returns (uint256,string,string,string,string)",
    "function getDocumentCIDs(uint256) view returns (string[])",
    "function getPatientCount() view returns (uint256)",
    "event PatientAdded(uint256 indexed patientId,string firstName,string lastName)",
    "event DocumentAdded(uint256 indexed patientId,string cid)"
];

async function getProvider() {

    if (!window.ethereum) {
        throw new Error("MetaMask is not installed");
    }

    if (!CONTRACT_ADDRESS) {
        throw new Error("Contract address is missing in .env");
    }

    let provider = new BrowserProvider(window.ethereum);
    const network = await provider.getNetwork();

    // Si MetaMask n'est pas sur le bon réseau, on demande de changer
    if (network.chainId !== CHAIN_ID) {
        await window.ethereum.request({
            method: "wallet_switchEthereumChain",
            params: [{ chainId: "0x" + CHAIN_ID.toString(16) }]
        });
        provider = new BrowserProvider(window.ethereum);
    }

    return provider;
}

// Contrat avec signataire (écriture : addPatient, addDocument)
export async function getContract() {

    const provider = await getProvider();

    await provider.send("eth_requestAccounts", []);

    const signer = await provider.getSigner();

    return new Contract(CONTRACT_ADDRESS, CONTRACT_ABI, signer);
}

// Contrat en lecture seule (getPatient, getDocumentCIDs)
export async function getReadContract() {

    const provider = await getProvider();

    return new Contract(CONTRACT_ADDRESS, CONTRACT_ABI, provider);
}

// Vérifie que le compte MetaMask est le propriétaire du contrat
export async function checkOwner(contract) {

    const owner = await contract.owner();
    const signer = await contract.runner.getAddress();

    if (owner.toLowerCase() !== signer.toLowerCase()) {
        throw new Error(
            `Only the contract owner (${owner}) can write. Current account: ${signer}`
        );
    }
}

// Lit l'ID du patient directement dans l'événement PatientAdded de la transaction
export function getPatientIdFromReceipt(contract, receipt) {

    for (const log of receipt.logs) {
        try {
            const parsed = contract.interface.parseLog(log);
            if (parsed && parsed.name === "PatientAdded") {
                return parsed.args.patientId;
            }
        } catch {
            // log d'un autre contrat : on ignore
        }
    }

    throw new Error("PatientAdded event not found in transaction");
}

export function getErrorMessage(error) {
    return (
        error?.reason ||
        error?.shortMessage ||
        error?.message ||
        "An error occurred"
    );
}

export { CONTRACT_ADDRESS };
