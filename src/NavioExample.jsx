
import { useEffect, useMemo, useRef, useState } from "react";
import navio from "navio";

const preferredColumns = [
  "title",
  "runtime",
  "popularity",
  "vote_average",
  "vote_count",
  "budget",
  "revenue",
  "original_language",
];

export default function NavioExample({
  data,
  height = 500,
  minRowHeight = 20,
}) {
  const containerRef = useRef(null);

  const [recluster, setRecluster] = useState(true);
  const [selection, setSelection] = useState(null);
  const [displaySelection, setDisplaySelection] = useState(null);

  // Columnas que existen en el CSV
  const availableColumns = useMemo(() => {
    return data.length ? Object.keys(data[0]) : [];
  }, [data]);

  // Detectar variables numéricas completas
  const numericColumns = useMemo(() => {
    return availableColumns.filter(name =>
      // Debe existir al menos un valor numérico válido
      data.some(row =>
        typeof row[name] === "number" &&
        Number.isFinite(row[name])
      ) &&
      // Los demás valores pueden ser números o estar ausentes
      data.every(row =>
        row[name] == null ||
        (typeof row[name] === "number" &&
        Number.isFinite(row[name]))
      )
    );
  }, [data, availableColumns]);


  // Variables que utiliza K-Means
  const selectedAttributes = useMemo(() => {
    if (selection?.data === data) {
      return selection.names;
    }

    const defaultAttributes = numericColumns.includes("runtime")
      ? ["runtime", "popularity", "vote_average"]
      : ["RVPA", "RVPLSD"];

    return defaultAttributes.filter(name =>
      numericColumns.includes(name)
    );
  }, [selection, data, numericColumns]);

  // Columnas que aparecen en la visualización
  const visibleColumns = useMemo(() => {
    const preferred = preferredColumns.filter(name =>
      availableColumns.includes(name)
    );

    const defaults = [
      ...new Set([
        ...selectedAttributes,
        ...(preferred.length > 0
          ? preferred
          : availableColumns
              .filter(name => name !== "id")
              .slice(0, 8)),
      ]),
    ];

    if (displaySelection?.data === data) {
      return displaySelection.names.filter(name =>
        availableColumns.includes(name)
      );
    }

    return defaults;
  }, [
    data,
    availableColumns,
    selectedAttributes,
    displaySelection,
  ]);

  function toggleAttribute(name) {
    const names = selectedAttributes.includes(name)
      ? selectedAttributes.filter(attr => attr !== name)
      : [...selectedAttributes, name];

    setSelection({ data, names });
  }

  function toggleVisibleColumn(name) {
    const names = visibleColumns.includes(name)
      ? visibleColumns.filter(attr => attr !== name)
      : [...visibleColumns, name];

    if (names.length === 0) return;

    setDisplaySelection({ data, names });
  }

  // Crear o actualizar Navio
  useEffect(() => {
    if (!data.length || !visibleColumns.length) return;

    const nv = navio(containerRef.current, {
      height,
      settingsKey: null,
      attribWidth: 60,
      representativeSelection: {
        algorithm:
          selectedAttributes.length > 0 ? "kmeans" : "original",
        attributes: selectedAttributes,
        k: 20,
        recluster,
        minRowHeight,
      },
    });

    nv.data(data);
    nv.addAllAttribs(visibleColumns);

    // Actualizar las zonas interactivas tras añadir las columnas
    nv.hardUpdate();

    return () => nv.destroy();
  }, [data, height, minRowHeight, recluster, selectedAttributes, visibleColumns]);

  return (
    <div style={{ textAlign: "left" }}>
      <label style={{ display: "block", marginBottom: 12 }}>
        <input
          type="checkbox"
          checked={recluster}
          onChange={e => setRecluster(e.target.checked)}
        />
        {" "}Reclustering en tablas sucesivas
      </label>

      <div style={{ marginBottom: 15 }}>
        <strong>Variables para K-Means: </strong>

        {numericColumns.map(name => (
          <label key={name} style={{ marginRight: 15 }}>
            <input
              type="checkbox"
              checked={selectedAttributes.includes(name)}
              onChange={() => toggleAttribute(name)}
            />
            {" "}{name}
          </label>
        ))}

        {numericColumns.length === 0 && (
          <span>No hay variables numéricas completas.</span>
        )}
      </div>

      <details style={{ marginBottom: 15 }}>
        <summary>Elegir columnas visibles</summary>

        <div style={{ marginTop: 10 }}>
          {availableColumns.map(name => (
            <label key={name} style={{ marginRight: 12 }}>
              <input
                type="checkbox"
                checked={visibleColumns.includes(name)}
                disabled={
                  visibleColumns.length === 1 &&
                  visibleColumns.includes(name)
                }
                onChange={() => toggleVisibleColumn(name)}
              />
              {" "}{name}
            </label>
          ))}
        </div>
      </details>

      <div
        ref={containerRef}
        aria-label="Data explorer"
      />
    </div>
  );
}
