"use client";

import { useState } from "react";

export default function Home() {
  const [status, setStatus] = useState("Not connected");
  const [isConnected, setIsConnected] = useState(false);
  const [port, setPort] = useState<any>(null);
  const [writer, setWriter] = useState<WritableStreamDefaultWriter<Uint8Array> | null>(null);

  // Feature-detect Web Serial safely (SSR + runtime)
  const hasWebSerial =
    typeof navigator !== "undefined" && "serial" in navigator && !!(navigator as any).serial;

  const connectSerial = async () => {
    if (!hasWebSerial) {
      setStatus("Web Serial not supported. Use Chrome/Edge on HTTPS or localhost.");
      return;
    }
    try {
      setStatus("Select the HC-05 COM port…");
      const p = await (navigator as any).serial.requestPort();
      await p.open({ baudRate: 9600 }); // HC-05 default
      const w = p.writable.getWriter();

      setPort(p);
      setWriter(w);
      setIsConnected(true);
      setStatus("Connected");
    } catch (e) {
      console.error(e);
      setStatus("Connection failed");
    }
  };

  const send = async (message: string) => {
    if (!writer) {
      setStatus("Not connected");
      return;
    }
    try {
      // Append '\n' so Arduino can detect end of message
      const payload = message + "\n";
      await writer.write(new TextEncoder().encode(payload));
      setStatus(`Sent "${message}"`);
    } catch (e) {
      console.error(e);
      setStatus("Send failed");
    }
  };
  

  const disconnect = async () => {
    try {
      if (writer) {
        writer.releaseLock();
        setWriter(null);
      }
      if (port) {
        await port.close();
        setPort(null);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setIsConnected(false);
      setStatus("Disconnected");
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-8">
      <h1 className="text-4xl font-bold mb-6">HC-05 RGB Controller (Web Serial)</h1>

      <div className="w-full max-w-sm bg-white p-6 rounded-lg shadow">
        <p className="mb-4">
          Status:{" "}
          <span className={`font-medium ${isConnected ? "text-green-600" : "text-red-600"}`}>
            {status}
          </span>
        </p>

        {!hasWebSerial ? (
          <p className="text-red-600">
            Web Serial not supported. Use Chrome/Edge on HTTPS or localhost.
          </p>
        ) : !isConnected ? (
          <button
            onClick={connectSerial}
            className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white rounded"
          >
            Connect HC-05 (Serial)
          </button>
        ) : (
          <div className="space-y-3">
            <div className="flex justify-around">
              <button
                onClick={() => send("RED")}
                className="px-4 py-2 bg-red-500 hover:bg-red-600 text-white rounded"
              >
                R
              </button>
              <button
                onClick={() => send("GREEN")}
                className="px-4 py-2 bg-green-500 hover:bg-green-600 text-white rounded"
              >
                G
              </button>
              <button
                onClick={() => send("BLUE")}
                className="px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded"
              >
                B
              </button>
            </div>
            <button
              onClick={disconnect}
              className="w-full py-3 bg-gray-600 hover:bg-gray-700 text-white rounded"
            >
              Disconnect
            </button>
          </div>
        )}
      </div>
    </div>
  );
}