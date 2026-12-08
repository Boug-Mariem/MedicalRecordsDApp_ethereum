
// Sélecteur de fichiers (PDF / images) avec la liste des fichiers choisis
function FileInput({ files, setFiles, inputKey }) {

    return (
        <div className="file-input">

            <input
                key={inputKey}
                type="file"
                multiple
                accept=".pdf,image/*"
                onChange={(e) => setFiles(Array.from(e.target.files || []))}
            />

            {files.length > 0 && (
                <ul className="file-list">
                    {files.map((f) => (
                        <li key={f.name}>
                            {f.name} <span className="muted">({(f.size / 1024).toFixed(1)} KB)</span>
                        </li>
                    ))}
                </ul>
            )}

        </div>
    );
}

export default FileInput;
