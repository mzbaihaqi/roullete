import { useEffect, useState, useCallback } from "react";
import "./App.css";
import { Wheel } from "react-custom-roulette";
import BayarDek from "./BayarDek";

// Hook ambil data dari Google Sheet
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

function getRandomColor() {
  const letters = "0123456789ABCDEF";
  let color = "#";
  for (let i = 0; i < 6; i++) {
    color += letters[Math.floor(Math.random() * 16)];
  }
  return color;
}

function App() {
  const SHEET_ID = "1-H58WXJQHkCdxpjkyBn2tyT25jTiMJ3bb3wM2JViN7s";
  const API_KEY = "AIzaSyD8COwpSbFUlxKi2Fel_gpxuXhmtC6Q824";
  const { fixedPrize, refetch } = useFixedPrize(SHEET_ID, API_KEY);

  const [mustSpin, setMustSpin] = useState(false);
  const [prizeNumber, setPrizeNumber] = useState(0);
  const [winner, setWinner] = useState<string | null>(null);

  const [locked, setLocked] = useState(true);

  // State untuk input hadiah
  const [prizesInput, setPrizesInput] = useState("");

  // daftar hadiah
  const prizes = prizesInput
    .split("\n")
    .map((line) => line.trim())
    .filter((line) => line.length > 0)
    .map((option) => ({ option }));

  const backgroundColors = prizes.map(() => getRandomColor());

  const handleSpinClick = () => {
    if (!fixedPrize) return;
    if (prizes.length === 0) return;

    const forcedIndex = prizes.findIndex(
      (p) => p.option.toUpperCase() === fixedPrize
    );

    if (forcedIndex === -1) return;

    setPrizeNumber(forcedIndex);
    setMustSpin(true);
  };

  const handleClosePopup = () => {
    if (winner) {
      // hapus winner dari daftar prizesInput
      const newPrizes = prizesInput
        .split("\n")
        .map((line) => line.trim())
        .filter(
          (line) =>
            line.length > 0 && line.toUpperCase() !== winner.toUpperCase()
        )
        .join("\n");

      setPrizesInput(newPrizes);
    }

    setWinner(null); // tutup popup
    // kasih jeda 2 detik sebelum refetch
    setTimeout(() => {
      refetch();
      console.log("Refetched fixedPrize:", fixedPrize);
      
    }, 15000);
  };
  
  setLocked(true)
  if (locked) {
     return <BayarDek />;
  }

  return (
    <div className="h-screen flex flex-col justify-center items-center gap-6 relative">
      {/* <h1 className="text-8xl text-clip bg-gradient-to-l from-gray-400 to-white font-bold">VIPBET99</h1> */}
      <div
        className="absolute inset-0 bg-cover bg-center -z-30"
        style={{
          backgroundImage:
            "url('https://images.unsplash.com/photo-1604871000636-074fa5117945?q=80&w=687&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D')",
        }}
      />
      <div className="absolute inset-0 bg-black/70 -z-30" />{" "}
      {prizes.length > 0 && (
        <Wheel
          mustStartSpinning={mustSpin}
          prizeNumber={prizeNumber}
          data={prizes}
          spinDuration={0.5}
          outerBorderWidth={0}
          radiusLineWidth={0}
          innerRadius={20}
          backgroundColors={backgroundColors}
          textColors={["#FFFFFF"]}
          fontSize={38}
          onStopSpinning={() => {
            setMustSpin(false);
            setWinner(prizes[prizeNumber].option);
          }}
        />
      )}
      <button
        onClick={handleSpinClick}
        className="px-6 py-2 hover:cursor-pointer bg-red-600 text-white rounded-lg shadow-md hover:bg-red-700"
        disabled={mustSpin || prizes.length === 0}
      >
        Spin
      </button>
      {/* Textarea untuk input hadiah */}
      <textarea
        value={prizesInput}
        onChange={(e) => setPrizesInput(e.target.value)}
        placeholder="Ketik disini"
        className="border-2 text-xl px-3 py-2 rounded w-64 h-40 border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none text-white"
        spellCheck={false}
      />
      {/* Popup custom */}
      {winner && (
        <div className="absolute z-50 inset-0 bg-black/50 flex items-center justify-center">
          <div className="bg-gray-800 w-[400px] h-[400px] flex flex-col justify-between items-center p-6 rounded-xl shadow-lg">
            <div className="" />
            <p className="text-7xl text-white font-bold mb-6">{winner}</p>
            <button
              onClick={handleClosePopup}
              className="px-6 py-2 bg-green-600 text-white rounded-lg shadow hover:bg-green-700"
            >
              OK
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
