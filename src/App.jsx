import { useState } from "react";
import CsvLoader from "./CsvLoader.jsx";
import NavioExample from "./NavioExample.jsx";

export default function App() {
  const [data, setData] = useState([]);
  const [height, setHeight] = useState(500);
  const [minRowHeight, setMinRowHeight] = useState(20);

  return (
    <>
      <p>
        Test different strategies for row selection when the available space is
        insufficient to show all the data.
      </p>
      <p>Current Height: {height}px</p>
      <label>
        Altura de la tabla:{" "}
        <select
          value={height}
          onChange={(e) => setHeight(Number(e.target.value))}
        >
          <option value={300}>300 px</option>
          <option value={500}>500 px</option>
          <option value={700}>700 px</option>
          <option value={900}>900 px</option>
        </select>
      </label>

      <label style={{ display: "block", marginTop: 10 }}>
        Altura mínima de fila:{" "}
        <select
          value={minRowHeight}
          onChange={(e) => setMinRowHeight(Number(e.target.value))}
        >
          <option value={10}>10 px</option>
          <option value={15}>15 px</option>
          <option value={20}>20 px</option>
          <option value={25}>25 px</option>
        </select>
      </label>
      <NavioExample
        data={data}
        height={height}
        minRowHeight={minRowHeight}
      />
      <CsvLoader
        onData={setData}
        recordCount={data.length}
        currentHeight={height}
      />
    </>
  );
}
