import {
  selectRepresentatives,
  selectRepresentativesWithGroups
} from "./navio/src/representativeSelector.js";
import { selectKMeansRepresentatives } from "./navio/src/kmeansRepresentatives.js";
import { kmeans } from "ml-kmeans";

// Datos de ejemplo: dos grupos de personas
const datos = [
  { edad: 20, ingresos: 1200 },
  { edad: 22, ingresos: 1400 },
  { edad: 24, ingresos: 1500 },
  { edad: 55, ingresos: 3900 },
  { edad: 57, ingresos: 4100 },
  { edad: 59, ingresos: 4200 }
];

// Extraer las variables numéricas
const X = datos.map(d => [d.edad, d.ingresos]);

// Normalizar para equilibrar las escalas
const medias = [0, 1].map(j =>
  X.reduce((s, fila) => s + fila[j], 0) / X.length
);
const desv = [0, 1].map(j =>
  Math.sqrt(
    X.reduce((s, fila) => s + (fila[j] - medias[j]) ** 2, 0)
    / X.length
  ) || 1
);
const Xn = X.map(fila =>
  fila.map((v, j) => (v - medias[j]) / desv[j])
);

// Crear dos clusters
const resultado = kmeans(Xn, 2, { seed: 42 });

// Seleccionar una observación real por cluster
const indices = resultado.centroids.map((centro, cluster) => {
  let mejor = -1;
  let menorDistancia = Infinity;

  Xn.forEach((fila, i) => {
    if (resultado.clusters[i] !== cluster) return;

    const distancia = fila.reduce(
      (s, v, j) => s + (v - centro[j]) ** 2, 0
    );

    if (distancia < menorDistancia) {
      menorDistancia = distancia;
      mejor = i;
    }
  });

  return mejor;
});

console.log("Índices:", indices);
console.log("Representantes:", indices.map(i => datos[i]));

const nuevosIndices = selectKMeansRepresentatives(
  datos,
  datos.map((_, i) => i),
  ["edad", "ingresos"],
  2
);

console.log("Nueva función:", nuevosIndices);
console.log("Observaciones:", nuevosIndices.map(i => datos[i]));

const seleccion = selectRepresentatives(
  datos,
  datos.map((_, i) => i),
  {
    algorithm: "kmeans",
    attributes: ["edad", "ingresos"],
    k: 2
  }
);

console.log("Selector:", seleccion);
console.log("Observaciones:", seleccion.map(i => datos[i]));

const resultadoConGrupos = selectRepresentativesWithGroups(
  datos,
  datos.map((_, i) => i),
  {
    algorithm: "kmeans",
    attributes: ["edad", "ingresos"],
    k: 2
  }
);

console.log("Grupos:", [...resultadoConGrupos.groups.entries()]);

console.log(
  "Total de observaciones agrupadas:",
  [...resultadoConGrupos.groups.values()]
    .reduce((total, grupo) => total + grupo.length, 0)
);