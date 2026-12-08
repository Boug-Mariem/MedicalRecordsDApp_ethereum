
import { useState } from "react";
import {
    getContract,
    checkOwner,
    getPatientIdFromReceipt,
    getErrorMessage
} from "../services/ethereum";
import { uploadToIPFS } from "../services/ipfs";
import DocumentList from "./DocumentList";
import FileInput from "./FileInput";

const EMPTY_FORM = {
    firstName: "",
    lastName: "",
    phone: "",
    email: ""
};

function AddPatient() {

    const [form, setForm] = useState(EMPTY_FORM);
    const [files, setFiles] = useState([]);
    const [fileInputKey, setFileInputKey] = useState(0);
    const [loading, setLoading] = useState(false);
    const [steps, setSteps] = useState([]);
    const [error, setError] = useState("");
    const [result, setResult] = useState(null);

    function handleChange(e) {
        setForm({ ...form, [e.target.name]: e.target.value });
    }

    function addStep(text) {
        setSteps((prev) => [...prev, text]);
    }

    async function handleSubmit(e) {

        e.preventDefault();

        setLoading(true);
        setError("");
        setSteps([]);
        setResult(null);

        try {

            // 1. Connexion au Smart Contract + vérification du propriétaire
            addStep("Connecting to MetaMask...");
            const contract = await getContract();
            await checkOwner(contract);

            // 2. Envoyer d'abord les fichiers sur IPFS
            //    (si l'upload échoue, on n'écrit rien dans la blockchain)
            const cids = [];
            for (const file of files) {
                addStep(`Uploading "${file.name}" to IPFS...`);
                const cid = await uploadToIPFS(file);
                cids.push(cid);
                addStep(`"${file.name}" stored on IPFS → ${cid}`);
            }

            // 3. Enregistrer le patient dans la blockchain
            addStep("Saving patient on Ethereum (confirm in MetaMask)...");
            const patientTx = await contract.addPatient(
                form.firstName,
                form.lastName,
                form.phone,
                form.email
            );
            const receipt = await patientTx.wait();

            // ID lu dans l'événement PatientAdded (fiable)
            const patientId = getPatientIdFromReceipt(contract, receipt);
            addStep(`Patient #${patientId} saved (tx ${patientTx.hash.slice(0, 10)}...)`);

            // 4. Enregistrer chaque CID dans le Smart Contract
            for (let i = 0; i < cids.length; i++) {
                addStep(`Saving CID ${i + 1}/${cids.length} on Ethereum (confirm in MetaMask)...`);
                const documentTx = await contract.addDocument(patientId, cids[i]);
                await documentTx.wait();
            }

            addStep("Done!");

            setResult({
                patientId: patientId.toString(),
                name: `${form.firstName} ${form.lastName}`,
                cids
            });

            setForm(EMPTY_FORM);
            setFiles([]);
            setFileInputKey((k) => k + 1);

        } catch (err) {

            console.error(err);
            setError(getErrorMessage(err));

        } finally {

            setLoading(false);
        }
    }

    return (

        <div className="panel">

            <h2>Add a New Patient</h2>
            <p className="muted">
                Personal information is stored in the Smart Contract, files are stored on IPFS
                and only their CID is saved on Ethereum.
            </p>

            <form onSubmit={handleSubmit}>

                <div className="grid">
                    <div>
                        <label>First Name</label>
                        <input name="firstName" value={form.firstName} onChange={handleChange} placeholder="First name" required />
                    </div>
                    <div>
                        <label>Last Name</label>
                        <input name="lastName" value={form.lastName} onChange={handleChange} placeholder="Last name" required />
                    </div>
                    <div>
                        <label>Phone</label>
                        <input name="phone" value={form.phone} onChange={handleChange} placeholder="Phone number" required />
                    </div>
                    <div>
                        <label>Email</label>
                        <input type="email" name="email" value={form.email} onChange={handleChange} placeholder="Email" required />
                    </div>
                </div>

                <label>Medical Documents (PDF / Images)</label>
                <FileInput files={files} setFiles={setFiles} inputKey={fileInputKey} />

                <button type="submit" disabled={loading}>
                    {loading ? "Processing..." : `Add Patient${files.length ? ` + ${files.length} file(s)` : ""}`}
                </button>

            </form>

            {steps.length > 0 && (
                <ul className="steps">
                    {steps.map((s, i) => <li key={i}>{s}</li>)}
                </ul>
            )}

            {error && <p className="error">{error}</p>}

            {result && (
                <div className="result">
                    <h3>Patient #{result.patientId} saved</h3>
                    <p>
                        <strong>{result.name}</strong> — use ID <strong>{result.patientId}</strong> to consult the record.
                    </p>
                    <h4>Stored documents (CID)</h4>
                    <DocumentList cids={result.cids} />
                </div>
            )}

        </div>
    );
}

export default AddPatient;
