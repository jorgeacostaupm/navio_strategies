
import { selectKMeansWithGroups } from "./kmeansRepresentatives.js";

// Algoritmos disponibles
const algorithms = {
  kmeans: ({ data, indices, attributes, k }) =>
    selectKMeansWithGroups(data, indices, attributes, k)
};

// Devuelve representantes y grupos
export function selectRepresentativesWithGroups(data, indices, options = {}) {
  const {
    algorithm = "kmeans",
    attributes,
    k
  } = options;

  if (!Array.isArray(attributes) || attributes.length === 0) {
    throw new Error("Debes indicar los atributos");
  }

  if (!Number.isInteger(k) || k < 1) {
    throw new Error("K debe ser un entero positivo");
  }

  const selector = Object.hasOwn(algorithms, algorithm)
    ? algorithms[algorithm]
    : null;

  if (!selector) {
    throw new Error(`Algoritmo no disponible: ${algorithm}`);
  }

  return selector({ data, indices, ...options });
}

// Mantiene la compatibilidad con el código actual de Navio
export function selectRepresentatives(data, indices, options = {}) {
  return selectRepresentativesWithGroups(
    data,
    indices,
    options
  ).representatives;
}
