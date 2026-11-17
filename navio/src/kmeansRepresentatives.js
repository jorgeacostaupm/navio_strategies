
import { kmeans } from "ml-kmeans";

export function selectKMeansRepresentatives(data, indices, atributos, K) {
  if (!Number.isInteger(K) || K < 1) {
    throw new Error("K debe ser un entero positivo");
  }

  if (indices.length <= K) return [...indices];

  // 1. Obtener los valores de las observaciones
  const X = indices.map(i =>
    atributos.map(nombre => data[i][nombre])
  );

  // Primera versión: solo acepta valores numéricos válidos
  if (X.some(fila => fila.some(v => !Number.isFinite(v)))) {
    throw new Error("Hay valores no numéricos o ausentes");
  }

  // 2. Normalizar las variables
  const medias = atributos.map((_, j) =>
    X.reduce((s, fila) => s + fila[j], 0) / X.length
  );

  const desv = atributos.map((_, j) =>
    Math.sqrt(
      X.reduce((s, fila) => s + (fila[j] - medias[j]) ** 2, 0)
      / X.length
    ) || 1
  );

  const Xn = X.map(fila =>
    fila.map((v, j) => (v - medias[j]) / desv[j])
  );

  // 3. Ejecutar K-Means
  const resultado = kmeans(Xn, K, { seed: 42 });

  // 4. Elegir una observación real de cada cluster
  return resultado.centroids.map((centro, cluster) => {
    let mejorIndice = -1;
    let menorDistancia = Infinity;

    Xn.forEach((fila, i) => {
      if (resultado.clusters[i] !== cluster) return;

      const distancia = fila.reduce(
        (s, v, j) => s + (v - centro[j]) ** 2, 0
      );

      if (distancia < menorDistancia) {
        menorDistancia = distancia;
        mejorIndice = i;
      }
    });

    if (mejorIndice === -1) {
      throw new Error("Cluster sin representante");
    }

    return indices[mejorIndice];
  });
}
