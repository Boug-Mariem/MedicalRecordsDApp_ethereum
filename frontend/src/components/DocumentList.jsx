
import { useState } from "react";
import { getIPFSUrl, getPublicIPFSUrl } from "../services/ipfs";

// Affiche un document IPFS : aperçu si c'est une image, sinon icône PDF
function DocumentCard({ cid, index }) {

    const [isImage, setIsImage] = useState(true);
    const [copied, setCopied] = useState(false);

    const url = getIPFSUrl(cid);

    async function copyCID() {
        await navigator.clipboard.writeText(cid);
        setCopied(true);
        setTimeout(() => setCopied(false), 1500);
    }

    return (

        <div className="document">

            <div className="doc-preview">
                {isImage ? (
                    <img
                        src={url}
                        alt={`Document ${index}`}
                        onError={() => setIsImage(false)}
                    />
                ) : (
                    <span className="doc-icon">PDF</span>
                )}
            </div>

            <div className="doc-body">

                <p className="doc-title">Document {index}</p>

                <div className="cid-row">
                    <code className="cid">{cid}</code>
                    <button type="button" className="small" onClick={copyCID}>
                        {copied ? "Copied!" : "Copy CID"}
                    </button>
                </div>

                <div className="doc-links">
                    <a href={url} target="_blank" rel="noopener noreferrer">
                        Open (Pinata)
                    </a>
                    <a href={getPublicIPFSUrl(cid)} target="_blank" rel="noopener noreferrer">
                        Open (ipfs.io)
                    </a>
                </div>

            </div>

        </div>
    );
}

function DocumentList({ cids }) {

    if (!cids || cids.length === 0) {
        return <p className="muted">No documents available.</p>;
    }

    return (
        <div className="documents">
            {cids.map((cid, i) => (
                <DocumentCard key={`${cid}-${i}`} cid={cid} index={i + 1} />
            ))}
        </div>
    );
}

export default DocumentList;
