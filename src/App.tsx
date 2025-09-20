import { useEffect, useState, useCallback } from "react";
import "./App.css";
import { Wheel } from "react-custom-roulette";

// Hook untuk ambil data hadiah fixed dari Google Sheet
function useFixedPrize(sheetId: string, apiKey: string) {
  const [fixedPrize, setFixedPrize] = useState<string | null>(null);

  const fetchData = useCallback(async () => {
    try {
      const response = await fetch(
        `https://sheets.googleapis.com/v4/spreadsheets/${sheetId}/values/Sheet1!G2?key=${apiKey}`
      );
      const data = await response.json();
      console.log("Fetched data:", data.values);

      if (data.values && data.values[0] && data.values[0][0]) {
        setFixedPrize(data.values[0][0].trim().toUpperCase());
      } else {
        setFixedPrize(null);
      }
    } catch (error) {
      console.error("Error fetching data:", error);
    }
  }, [sheetId, apiKey]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  return { fixedPrize, refetch: fetchData };
}

function App() {
  const SHEET_ID = "1-H58WXJQHkCdxpjkyBn2tyT25jTiMJ3bb3wM2JViN7s";
  const API_KEY = "AIzaSyD8COwpSbFUlxKi2Fel_gpxuXhmtC6Q824";
  const { fixedPrize, refetch } = useFixedPrize(SHEET_ID, API_KEY);

  const [mustSpin, setMustSpin] = useState(false);
  const [prizeNumber, setPrizeNumber] = useState(0);
  const [winner, setWinner] = useState<string | null>(null);

  // State untuk input hadiah (textarea) → kosong dari awal
  const [prizesInput, setPrizesInput] = useState("");

  // pecah input jadi array hadiah
  const prizes = prizesInput
    .split("\n")
    .map((line) => line.trim())
    .filter((line) => line.length > 0)
    .map((option) => ({ option }));

  // warna dasar untuk roda
  const baseColors = ["#ef4444", "#22c55e", "#3b82f6", "#eab308"]; // R, G, B, Y
  const backgroundColors = prizes.map(
    (_, i) => baseColors[i % baseColors.length]
  );

  const handleSpinClick = () => {
    if (!fixedPrize) {
      alert("Belum ada hadiah dari master data!");
      return;
    }

    if (prizes.length === 0) {
      alert("Daftar hadiah masih kosong!");
      return;
    }

    // cari index hadiah sesuai value dari master
    const forcedIndex = prizes.findIndex(
      (p) => p.option.toUpperCase() === fixedPrize
    );

    if (forcedIndex === -1) {
      alert(`Hadiah ${fixedPrize} tidak ada di daftar!`);
      return;
    }

    setPrizeNumber(forcedIndex);
    setMustSpin(true);
  };

  return (
    <div className="h-screen flex flex-col justify-center items-center gap-6">
      {/* render roda hanya jika ada data hadiah */}
      {prizes.length > 0 && (
        <Wheel
          mustStartSpinning={mustSpin}
          prizeNumber={prizeNumber}
          data={prizes}
          spinDuration={0.2}
          outerBorderWidth={0}
          radiusLineWidth={0}
          innerRadius={20}
          backgroundColors={backgroundColors}
          textColors={["#000000"]}
          onStopSpinning={() => {
            setMustSpin(false);
            const result = prizes[prizeNumber].option;
            setWinner(result);

            // popup hasil
            alert(`🎯 Hasil: ${result}`);

            // fetch ulang data setelah klik OK
            refetch();
          }}
        />
      )}

      {/* Textarea untuk input hadiah */}
      <textarea
        value={prizesInput}
        onChange={(e) => setPrizesInput(e.target.value)}
        placeholder="Masukkan hadiah, pisahkan dengan Enter"
        className="border px-3 py-2 rounded w-64 h-32"
        spellCheck={false}
      />

      <button
        onClick={handleSpinClick}
        className="px-6 py-2 bg-blue-600 text-white rounded-lg shadow-md hover:bg-blue-700"
        disabled={mustSpin || prizes.length === 0}
      >
        Spin sesuai Master
      </button>
    </div>
  );
}

export default App;
