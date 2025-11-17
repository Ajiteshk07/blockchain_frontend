import { useEffect, useState } from "react";
import { BrowserProvider, Contract, formatEther } from "ethers";
import { motion } from "framer-motion";
import { FaEthereum, FaRegSnowflake, FaCheckCircle, FaTimesCircle } from "react-icons/fa";
import MilkCompliance from "./MilkCompliance.json";
import { runPBFTConsensus } from "./pbft"; // ✅ PBFT simulation

const contractAddress = "0xe7f1725E7734CE288F8367e1Bb143E90bb3F0512";

function App() {
  const [account, setAccount] = useState("");
  const [balance, setBalance] = useState("");
  const [contract, setContract] = useState(null);
  const [id, setId] = useState("");
  const [origin, setOrigin] = useState("");
  const [temp, setTemp] = useState("");
  const [batch, setBatch] = useState(null);
  const [consensus, setConsensus] = useState(null);
  const [blockInfo, setBlockInfo] = useState(null);
  const [isConnecting, setIsConnecting] = useState(false);

  useEffect(() => {
    const init = async () => {
      if (!window.ethereum) {
        alert("🦊 Please install MetaMask first!");
        return;
      }

      try {
        const provider = new BrowserProvider(window.ethereum);
        const accounts = await provider.listAccounts();

        if (accounts.length === 0) {
          setIsConnecting(true);
          await provider.send("eth_requestAccounts", []);
          setIsConnecting(false);
        }

        const signer = await provider.getSigner();
        const addr = await signer.getAddress();
        setAccount(addr);

        const bal = await provider.getBalance(addr);
        setBalance(formatEther(bal));

        const milkContract = new Contract(contractAddress, MilkCompliance.abi, signer);
        setContract(milkContract);

        window.ethereum.on("accountsChanged", () => window.location.reload());
        window.ethereum.on("chainChanged", () => window.location.reload());
      } catch (err) {
        console.error("Connection error:", err);
        alert("❌ Failed to connect wallet: " + (err.message || err));
        setIsConnecting(false);
      }
    };

    init();
  }, []);

  // 🥛 Add batch with PBFT simulation
  const handleAddBatch = async () => {
    if (!contract) return alert("Contract not connected yet!");

    const result = runPBFTConsensus({ id, origin, temp });
    setConsensus(result);

    if (!result.consensusReached) {
      alert("❌ Consensus failed — Block rejected.");
      setBlockInfo(null);
      return;
    }

    try {
      const tx = await contract.addBatch(parseInt(id), origin, parseInt(temp));
      const receipt = await tx.wait();

      const provider = contract.runner.provider;
      const block = await provider.getBlock(receipt.blockNumber);

      setBlockInfo({
        blockNumber: block.number,
        blockHash: block.hash,
        txHash: receipt.hash,
      });

      alert("✅ Consensus succeeded! Batch added to blockchain.");
    } catch (e) {
      alert(e.reason || e.message || "Transaction failed.");
    }
  };

  const handleGetBatch = async () => {
    if (!contract) return alert("Contract not connected yet!");
    try {
      const data = await contract.getBatch(parseInt(id));
      setBatch(data);
    } catch (e) {
      alert("❌ Batch not found or error fetching data.");
    }
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "linear-gradient(135deg, #0f2027, #203a43, #2c5364)",
        color: "#fff",
        fontFamily: "'Poppins', sans-serif",
        padding: "40px",
      }}
    >
      <motion.div
        initial={{ opacity: 0, y: -50 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        style={{ textAlign: "center" }}
      >
        <h1>🥛 Milk Compliance Tracker</h1>
        <p style={{ opacity: 0.8 }}>Powered by Blockchain + PBFT Consensus</p>
      </motion.div>

      <motion.div
        className="wallet-info"
        initial={{ scale: 0.9 }}
        animate={{ scale: 1 }}
        transition={{ duration: 0.5 }}
        style={{
          marginTop: "30px",
          background: "rgba(255,255,255,0.1)",
          padding: "20px",
          borderRadius: "15px",
          textAlign: "center",
          boxShadow: "0 0 20px rgba(255,255,255,0.2)",
        }}
      >
        {isConnecting ? (
          <p>🦊 Connecting to MetaMask...</p>
        ) : (
          <>
            <p>
              <FaEthereum /> <b>Wallet:</b> {account || "Not connected"}
            </p>
            <p>
              💰 <b>Balance:</b> {balance || "0"} ETH
            </p>
          </>
        )}
      </motion.div>

      <motion.div
        className="input-area"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.3 }}
        style={{
          marginTop: "40px",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: "10px",
        }}
      >
        <input
          placeholder="Batch ID"
          onChange={(e) => setId(e.target.value)}
          style={inputStyle}
        />
        <input
          placeholder="Origin"
          onChange={(e) => setOrigin(e.target.value)}
          style={inputStyle}
        />
        <input
          placeholder="Temp (°C)"
          onChange={(e) => setTemp(e.target.value)}
          style={inputStyle}
        />
        <div style={{ marginTop: "10px" }}>
          <button style={buttonStyle} onClick={handleAddBatch}>
            🚀 Add Batch (with PBFT)
          </button>
          <button style={buttonStyle} onClick={handleGetBatch}>
            🔍 Get Batch
          </button>
        </div>
      </motion.div>

      {/* PBFT Results */}
      {consensus && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
          style={sectionCard}
        >
          <h3>🧠 PBFT Node Votes</h3>
          {consensus.nodes.map((n) => (
            <p key={n.id}>
              Node {n.id}:{" "}
              {n.status === "agree" ? (
                <FaCheckCircle color="lime" />
              ) : (
                <FaTimesCircle color="red" />
              )}
            </p>
          ))}
          <p>
            <b>Result:</b>{" "}
            {consensus.consensusReached ? "✅ Consensus achieved!" : "❌ Failed!"}
          </p>
        </motion.div>
      )}

      {/* Block Info */}
      {blockInfo && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
          style={sectionCard}
        >
          <h3>📦 Block Info</h3>
          <p><b>Block #:</b> {blockInfo.blockNumber}</p>
          <p><b>Hash:</b> {blockInfo.blockHash}</p>
          <p><b>Tx Hash:</b> {blockInfo.txHash}</p>
        </motion.div>
      )}

      {/* Batch Info */}
      {batch && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
          style={sectionCard}
        >
          <h3>🥛 Batch Data</h3>
          <p>ID: {Number(batch.id)}</p>
          <p>Origin: {batch.origin}</p>
          <p>
            Temp: {Number(batch.temp)}°C <FaRegSnowflake color="#00d4ff" />
          </p>
          <p>
            Compliant:{" "}
            {batch.compliant ? (
              <FaCheckCircle color="lime" />
            ) : (
              <FaTimesCircle color="red" />
            )}
          </p>
        </motion.div>
      )}
    </div>
  );
}

// 🎨 Reusable Styles
const inputStyle = {
  padding: "10px",
  borderRadius: "10px",
  border: "none",
  width: "250px",
  textAlign: "center",
  outline: "none",
};

const buttonStyle = {
  background: "linear-gradient(90deg, #ff8c00, #ff2e63)",
  color: "#fff",
  border: "none",
  padding: "10px 15px",
  borderRadius: "10px",
  cursor: "pointer",
  margin: "5px",
  fontWeight: "bold",
};

const sectionCard = {
  background: "rgba(255,255,255,0.1)",
  padding: "20px",
  borderRadius: "15px",
  marginTop: "30px",
  boxShadow: "0 0 20px rgba(255,255,255,0.15)",
};

export default App;
