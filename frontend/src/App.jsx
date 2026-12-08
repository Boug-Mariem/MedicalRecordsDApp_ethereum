
import { useState } from "react";
import AddPatient from "./components/AddPatient";
import ConsultPatient from "./components/ConsultPatient";
import { CONTRACT_ADDRESS } from "./services/ethereum";
import "./App.css";

function App() {

    const [activePage, setActivePage] = useState("add");

    return (

        <div className="app">

            <header>
                <h1>Medical Records DApp</h1>
                <p>Decentralized Medical Records Management</p>
            </header>

            <nav>

                <button
                    className={activePage === "add" ? "active" : ""}
                    onClick={() => setActivePage("add")}
                >
                    Add Patient
                </button>

                <button
                    className={activePage === "consult" ? "active" : ""}
                    onClick={() => setActivePage("consult")}
                >
                    Consult Records
                </button>

            </nav>

            <main>

                {activePage === "add" && <AddPatient />}

                {activePage === "consult" && <ConsultPatient />}

            </main>

            <footer>
                <p>Ethereum (Sepolia) + IPFS | Medical Records DApp</p>
                <p className="cid">Contract: {CONTRACT_ADDRESS}</p>
            </footer>

        </div>
    );
}

export default App;
