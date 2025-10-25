import React, { useState } from "react";
import axios from "axios";

const NUMERIC_FIELDS = [
  "packet_length",
  "duration",
  "source_port",
  "destination_port",
  "bytes_sent",
  "bytes_received",
  "flow_packets",
  "total_fwd_packets",
  "total_bwd_packets",
  "sub_flow_fwd_bytes",
  "sub_flow_bwd_bytes",
];

const InputForm = ({ onResult }) => {
  const [formData, setFormData] = useState({
    packet_length: "",
    duration: "",
    source_port: "",
    destination_port: "",
    bytes_sent: "",
    bytes_received: "",
    flow_packets: "",
    total_fwd_packets: "",
    total_bwd_packets: "",
    sub_flow_fwd_bytes: "",
    sub_flow_bwd_bytes: "",
    attack_type: "Normal", // Default value
    label: "",
  });

  const [isLoading, setIsLoading] = useState(false); // State to show loading indicator

  // Handle form field changes

  // Handle form field changes
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value,
    });
  };

  // Handle form submission
  const handleSubmit = async(e) => {
    e.preventDefault();
    setIsLoading(true); // Show loading state
    // Call an API or function to process the data (e.g., submit the data to the backend)
    console.log(formData);
    onResult?.(null);

    const payload = NUMERIC_FIELDS.reduce(
      (acc, field) => ({
        ...acc,
        [field]: formData[field] === "" ? 0 : Number(formData[field]),
      }),
      { attack_type: formData.attack_type, label: formData.label }
    );

    if (Object.values(payload).some((value) => Number.isNaN(value))) {
      setIsLoading(false);
      const errorMessage = "Please enter valid numeric values for all fields.";
      console.error(errorMessage);
      onResult?.({ error: errorMessage });
      return;
    }

    try {
      const res = await axios.post("http://localhost:5002/predict", payload, {
        headers: {
          "Content-Type": "application/json",
        },
      });
      console.log("Server response:", res.data);
      onResult?.(res.data);
    } catch (error) {
      console.error("Error submitting data:", error);
      const message =
        error.response?.data?.error || "Error occurred while processing the request.";
      onResult?.({ error: message });
    } finally {
      setIsLoading(false); // Hide loading state
    }
  };

  return (
    <div className="bg-[var(--card)]/80 border border-white/10 rounded-xl shadow-xl backdrop-blur-sm p-6 text-white">
      <form
        onSubmit={handleSubmit}
        id="model-input-form"
        className="space-y-6 font-sans"
        autoComplete="off"
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold">Realtime Flow Scoring</h2>
            <p className="text-xs text-[var(--muted-2)]">
              Provide packet telemetry to generate a fresh anomaly prediction.
            </p>
          </div>
          <span className="px-2 py-1 text-[10px] uppercase tracking-wide rounded-full bg-blue-500/10 text-blue-300 border border-blue-500/30">
            Live model
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
          <div className="flex flex-col gap-1">
            <label htmlFor="packet_length" className="text-sm font-medium text-white/80">
              Packet Length
            </label>
            <input
              type="number"
              id="packet_length"
              name="packet_length"
              value={formData.packet_length}
              onChange={handleChange}
              required
              className="w-full rounded-lg border border-white/10 bg-[var(--bg-dark)]/80 px-3 py-2 text-sm text-white placeholder-white/30 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/30 transition"
            />
          </div>
          <div className="flex flex-col gap-1">
            <label htmlFor="duration" className="text-sm font-medium text-white/80">
              Duration
            </label>
            <input
              type="number"
              id="duration"
              name="duration"
              value={formData.duration}
              onChange={handleChange}
              required
              className="w-full rounded-lg border border-white/10 bg-[var(--bg-dark)]/80 px-3 py-2 text-sm text-white placeholder-white/30 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/30 transition"
            />
          </div>
          <div className="flex flex-col gap-1">
            <label htmlFor="source_port" className="text-sm font-medium text-white/80">
              Source Port
            </label>
            <input
              type="number"
              id="source_port"
              name="source_port"
              value={formData.source_port}
              onChange={handleChange}
              required
              className="w-full rounded-lg border border-white/10 bg-[var(--bg-dark)]/80 px-3 py-2 text-sm text-white placeholder-white/30 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/30 transition"
            />
          </div>

          <div className="flex flex-col gap-1">
            <label htmlFor="destination_port" className="text-sm font-medium text-white/80">
              Destination Port
            </label>
            <input
              type="number"
              id="destination_port"
              name="destination_port"
              value={formData.destination_port}
              onChange={handleChange}
              required
              className="w-full rounded-lg border border-white/10 bg-[var(--bg-dark)]/80 px-3 py-2 text-sm text-white placeholder-white/30 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/30 transition"
            />
          </div>
          <div className="flex flex-col gap-1">
            <label htmlFor="bytes_sent" className="text-sm font-medium text-white/80">
              Bytes Sent
            </label>
            <input
              type="number"
              id="bytes_sent"
              name="bytes_sent"
              value={formData.bytes_sent}
              onChange={handleChange}
              required
              className="w-full rounded-lg border border-white/10 bg-[var(--bg-dark)]/80 px-3 py-2 text-sm text-white placeholder-white/30 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/30 transition"
            />
          </div>
          <div className="flex flex-col gap-1">
            <label htmlFor="bytes_received" className="text-sm font-medium text-white/80">
              Bytes Received
            </label>
            <input
              type="number"
              id="bytes_received"
              name="bytes_received"
              value={formData.bytes_received}
              onChange={handleChange}
              required
              className="w-full rounded-lg border border-white/10 bg-[var(--bg-dark)]/80 px-3 py-2 text-sm text-white placeholder-white/30 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/30 transition"
            />
          </div>

          <div className="flex flex-col gap-1">
            <label htmlFor="flow_packets" className="text-sm font-medium text-white/80">
              Flow Packets / s
            </label>
            <input
              type="number"
              id="flow_packets"
              name="flow_packets"
              value={formData.flow_packets}
              onChange={handleChange}
              required
              className="w-full rounded-lg border border-white/10 bg-[var(--bg-dark)]/80 px-3 py-2 text-sm text-white placeholder-white/30 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/30 transition"
            />
          </div>
          <div className="flex flex-col gap-1">
            <label htmlFor="total_fwd_packets" className="text-sm font-medium text-white/80">
              Total Forward Packets
            </label>
            <input
              type="number"
              id="total_fwd_packets"
              name="total_fwd_packets"
              value={formData.total_fwd_packets}
              onChange={handleChange}
              required
              className="w-full rounded-lg border border-white/10 bg-[var(--bg-dark)]/80 px-3 py-2 text-sm text-white placeholder-white/30 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/30 transition"
            />
          </div>
          <div className="flex flex-col gap-1">
            <label htmlFor="total_bwd_packets" className="text-sm font-medium text-white/80">
              Total Backward Packets
            </label>
            <input
              type="number"
              id="total_bwd_packets"
              name="total_bwd_packets"
              value={formData.total_bwd_packets}
              onChange={handleChange}
              required
              className="w-full rounded-lg border border-white/10 bg-[var(--bg-dark)]/80 px-3 py-2 text-sm text-white placeholder-white/30 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/30 transition"
            />
          </div>

          <div className="flex flex-col gap-1">
            <label htmlFor="sub_flow_fwd_bytes" className="text-sm font-medium text-white/80">
              Sub Flow Forward Bytes
            </label>
            <input
              type="number"
              id="sub_flow_fwd_bytes"
              name="sub_flow_fwd_bytes"
              value={formData.sub_flow_fwd_bytes}
              onChange={handleChange}
              required
              className="w-full rounded-lg border border-white/10 bg-[var(--bg-dark)]/80 px-3 py-2 text-sm text-white placeholder-white/30 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/30 transition"
            />
          </div>
          <div className="flex flex-col gap-1">
            <label htmlFor="sub_flow_bwd_bytes" className="text-sm font-medium text-white/80">
              Sub Flow Backward Bytes
            </label>
            <input
              type="number"
              id="sub_flow_bwd_bytes"
              name="sub_flow_bwd_bytes"
              value={formData.sub_flow_bwd_bytes}
              onChange={handleChange}
              required
              className="w-full rounded-lg border border-white/10 bg-[var(--bg-dark)]/80 px-3 py-2 text-sm text-white placeholder-white/30 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/30 transition"
            />
          </div>

          <div className="flex flex-col gap-1">
            <label htmlFor="attack_type" className="text-sm font-medium text-white/80">
              Attack Type
            </label>
            <select
              id="attack_type"
              name="attack_type"
              value={formData.attack_type}
              onChange={handleChange}
              className="w-full rounded-lg border border-white/10 bg-[var(--bg-dark)]/80 px-3 py-2 text-sm text-white focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/30 transition"
            >
              <option value="DDoS">DDoS</option>
              <option value="Brute Force">Brute Force</option>
              <option value="Normal">Normal</option>
              <option value="Ransomware">Ransomware</option>
            </select>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <p className="text-[11px] text-[var(--muted-2)]">
            All values are required. Numeric fields accept unit-less counts from your telemetry.
          </p>
          <button
            type="submit"
            disabled={isLoading}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-blue-500 via-indigo-500 to-purple-500 px-6 py-2 text-sm font-semibold text-white shadow-lg shadow-blue-500/20 transition hover:from-blue-400 hover:via-indigo-500 hover:to-purple-500 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isLoading ? 'Scoring…' : 'Run Prediction'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default InputForm;
