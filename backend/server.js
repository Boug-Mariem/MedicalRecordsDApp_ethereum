
const express = require("express");
const cors = require("cors");
const multer = require("multer");
const dotenv = require("dotenv");
const path = require("path");

// Toujours lire le .env du dossier backend (même si on lance node depuis un autre dossier)
dotenv.config({ path: path.join(__dirname, ".env") });

const PINATA_JWT = (process.env.PINATA_JWT || "").trim();

const app = express();

app.use(cors({
    origin: "http://localhost:5173"
}));

const upload = multer({
    storage: multer.memoryStorage(),
    limits: {
        fileSize: 20 * 1024 * 1024
    }
});

// Tester le serveur
app.get("/", (req, res) => {
    res.send("Medical Records IPFS API is running");
});

// Envoyer un fichier vers Pinata
app.post("/upload", upload.single("file"), async (req, res) => {

    try {

        if (!req.file) {
            return res.status(400).json({
                error: "No file received"
            });
        }

        if (!PINATA_JWT) {
            return res.status(500).json({
                error: "PINATA_JWT is not configured"
            });
        }

        const formData = new FormData();

        const fileBlob = new Blob(
            [req.file.buffer],
            { type: req.file.mimetype }
        );

        formData.append(
            "file",
            fileBlob,
            req.file.originalname
        );

        const response = await fetch(
            "https://api.pinata.cloud/pinning/pinFileToIPFS",
            {
                method: "POST",
                headers: {
                    Authorization: `Bearer ${PINATA_JWT}`
                },
                body: formData
            }
        );

        const data = await response.json();

        if (!response.ok) {
            // Pinata renvoie parfois un objet { reason, details } : on le transforme en texte
            const err = data.error || data.message || "Pinata upload failed";
            const text = typeof err === "string"
                ? err
                : `${err.reason || "Pinata error"}: ${err.details || ""}`;

            console.error("Pinata error:", text);

            return res.status(response.status).json({ error: text });
        }

        console.log(`Uploaded ${req.file.originalname} -> ${data.IpfsHash}`);

        res.json({
            cid: data.IpfsHash,
            fileName: req.file.originalname,
            mimeType: req.file.mimetype,
            size: req.file.size
        });

    } catch (error) {

        console.error(error);

        res.status(500).json({
            error: "Upload failed"
        });
    }
});

const PORT = process.env.PORT || 3001;

app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
    console.log(PINATA_JWT ? "Pinata JWT loaded" : "WARNING: PINATA_JWT missing in backend/.env");
});
