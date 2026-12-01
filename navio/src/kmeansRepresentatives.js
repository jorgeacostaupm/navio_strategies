
import { kmeans } from "ml-kmeans";

export function selectKMeansWithGroups(data, indices, atributos, K) {
  if (!Number.isInteger(K) || K < 1) {
    throw new Error("K debe ser un entero positivo");
  }

  if (indices.length <= K) {
    return {
      representatives: [...indices],
      groups: new Map(indices.map(i => [i, [i]]))
    };
  }

  if (!Array.isArray(atributos) || atributos.length === 0) {
    throw new Error("Debes indicar atributos");
  }

  // Calcular la mediana de cada variable
  const medianas = atributos.map(nombre => {
    const valores = data
      .map(fila => fila[nombre])
      .filter(v => Number.isFinite(v))
      .sort((a, b) => a - b);

    if (valores.length === 0) {
      throw new Error(`No hay valores numéricos en ${nombre}`);
    }

    const mitad = Math.floor(valores.length / 2);

    return valores.length % 2 === 0
      ? (valores[mitad - 1] + valores[mitad]) / 2
      : valores[mitad];
  });

  // Preparar los datos para K-Means
  const X = indices.map(i =>
    atributos.map((nombre, j) => {
      const valor = data[i][nombre];

      // Sustituir valores ausentes por la mediana
      if (valor == null) {
        return medianas[j];
      }

      if (!Number.isFinite(valor)) {
        throw new Error(`Valor no numérico en ${nombre}`);
      }

      return valor;
    })
  );


  const medias = atributos.map((_, j) =>
    X.reduce((s, fila) => s + fila[j], 0) / X.length
  );

  const desv = atributos.map((_, j) =>
    Math.sqrt(
      X.reduce((s, fila) => s + (fila[j] - medias[j]) ** 2, 0) / X.length
    ) || 1
  );

  const Xn = X.map(fila =>
    fila.map((v, j) => (v - medias[j]) / desv[j])
  );

  const resultado = kmeans(Xn, K, { seed: 42 });

  const representatives = [];
  const groups = new Map();

  for (let cluster = 0; cluster < K; cluster++) {
    let mejorIndice = -1;
    let menorDistancia = Infinity;
    const miembros = [];

    Xn.forEach((fila, i) => {
      if (resultado.clusters[i] !== cluster) return;

      miembros.push(indices[i]);

      const distancia = fila.reduce(
        (s, v, j) => s + (v - resultado.centroids[cluster][j]) ** 2,
        0
      );

      if (distancia < menorDistancia) {
        menorDistancia = distancia;
        mejorIndice = i;
      }
    });

    if (mejorIndice === -1) {
      throw new Error("Cluster sin representante");
    }

    const representante = indices[mejorIndice];
    representatives.push(representante);
    groups.set(representante, miembros);
  }

  return { representatives, groups };
}

// Conservamos la función anterior para no romper Navio.
export function selectKMeansRepresentatives(data, indices, atributos, K) {
  return selectKMeansWithGroups(data, indices, atributos, K).representatives;
}
