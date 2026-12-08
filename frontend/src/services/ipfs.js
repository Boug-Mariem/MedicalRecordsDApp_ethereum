
const API_URL = "http://localhost:3001/upload";

// Envoie un fichier au backend, qui le transfère sur IPFS (Pinata). Retourne le CID.
export async function uploadToIPFS(file) {

    const formData = new FormData();

    formData.append("file", file);

    let response;

    try {
        response = await fetch(API_URL, {
            method: "POST",
            body: formData
        });
    } catch {
        throw new Error(
            "Cannot reach the backend (http://localhost:3001). Start it with: cd backend && npm start"
        );
    }

    const data = await response.json();

    if (!response.ok) {
        const err = typeof data.error === "string"
            ? data.error
            : JSON.stringify(data.error);
        throw new Error(`IPFS upload failed for "${file.name}": ${err}`);
    }

    return data.cid;
}

export function getIPFSUrl(cid) {

    const gateway =
        import.meta.env.VITE_IPFS_GATEWAY ||
        "https://gateway.pinata.cloud/ipfs/";

    return `${gateway}${cid}`;
}

// Passerelle publique de secours
export function getPublicIPFSUrl(cid) {
    return `https://ipfs.io/ipfs/${cid}`;
}
