
import { useState } from "react";
import {
    getContract,
    getReadContract,
    checkOwner,
    getErrorMessage
} from "../services/ethereum";
import { uploadToIPFS } from "../services/ipfs";
import DocumentList from "./DocumentList";
import FileInput from "./FileInput";

function ConsultPatient() {

    const [patientId, setPatientId] = useState("");
    const [patient, setPatient] = useState(null);
    const [cids, setCids] = useState([]);
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    // Ajout de documents à un patient existant
    const [files, setFiles] = useState([]);
    const [fileInputKey, setFileInputKey] = useState(0);
    const [uploading, setUploading] = useState(false);
    const [uploadMsg, setUploadMsg] = useState("");

    async function loadPatient(id) {

        const contract = await getReadContract();

        const result = await contract.getPatient(id);

        setPatient({
            id: result[0].toString(),
            firstName: result[1],
            lastName: result[2],
            phone: result[3],
            email: result[4]
        });

        const list = await contract.getDocumentCIDs(id);
        setCids([...list]);
    }

    async function searchPatient(e) {

        e.preventDefault();

        setPatient(null);
        setCids([]);
        setError("");
        setUploadMsg("");
        setLoading(true);

        try {

            if (!patientId || Number(patientId) < 1) {
                throw new Error("Enter a valid patient ID");
            }

            await loadPatient(patientId);

        } catch (err) {

            console.error(err);
            setError(getErrorMessage(err));

        } finally {

            setLoading(false);
        }
    }

    async function addDocuments() {

        setUploading(true);
        setUploadMsg("");
        setError("");

        try {

            const contract = await getContract();
            await checkOwner(contract);

            for (const file of files) {
                setUploadMsg(`Uploading "${file.name}" to IPFS...`);
                const cid = await uploadToIPFS(file);

                setUploadMsg(`Saving CID of "${file.name}" on Ethereum (confirm in MetaMask)...`);
                const tx = await contract.addDocument(patient.id, cid);
                await tx.wait();
            }

            setUploadMsg(`${files.length} document(s) added.`);
            setFiles([]);
            setFileInputKey((k) => k + 1);

            // Recharger la liste des CID depuis la blockchain
            await loadPatient(patient.id);

        } catch (err) {

            console.error(err);
            setError(getErrorMessage(err));
            setUploadMsg("");

        } finally {

            setUploading(false);
        }
    }

    return (

        <div className="panel">

            <h2>Consult Patient Records</h2>

            <form onSubmit={searchPatient} className="search">

                <input
                    type="number"
                    min="1"
                    value={patientId}
                    onChange={(e) => setPatientId(e.target.value)}
                    placeholder="Enter patient ID (e.g. 1)"
                    required
                />

                <button type="submit" disabled={loading}>
                    {loading ? "Searching..." : "Search"}
                </button>

            </form>

            {error && <p className="error">{error}</p>}

            {patient && (

                <div className="patient-info">

                    <h3>Patient #{patient.id}</h3>

                    <table className="info-table">
                        <tbody>
                            <tr><th>First Name</th><td>{patient.firstName}</td></tr>
                            <tr><th>Last Name</th><td>{patient.lastName}</td></tr>
                            <tr><th>Phone</th><td>{patient.phone}</td></tr>
                            <tr><th>Email</th><td>{patient.email}</td></tr>
                            <tr><th>Documents</th><td>{cids.length} CID(s) stored on Ethereum</td></tr>
                        </tbody>
                    </table>

                    <h3>Medical Documents (from IPFS)</h3>

                    <DocumentList cids={cids} />

                    <div className="add-docs">
                        <h4>Add documents to this patient</h4>
                        <FileInput files={files} setFiles={setFiles} inputKey={fileInputKey} />
                        <button
                            type="button"
                            onClick={addDocuments}
                            disabled={uploading || files.length === 0}
                        >
                            {uploading ? "Processing..." : "Upload to IPFS & save CID"}
                        </button>
                        {uploadMsg && <p className="message">{uploadMsg}</p>}
                    </div>

                </div>

            )}

        </div>
    );
}

export default ConsultPatient;
