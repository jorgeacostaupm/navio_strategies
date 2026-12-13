# Navio: representative selection strategies

A React and Vite project for developing and comparing different representative selection strategies in Navio when the number of data records exceeds the number of pixels available to display them.

## Where Navio lives

The local library source is in `navio/`. Its entry point is `navio/src/index.js`, and its main implementation is in `navio/src/navio.js`. The `src/NavioExample.jsx` component uses it with a simple sample dataset.

## How we import it

```jsx
import navio from "navio";
```

This works because `vite.config.js` defines the `navio` alias pointing to `navio/src/index.js`, so we use the local source code directly. Without the alias, we could write the following in `src/NavioExample.jsx`:

```jsx
import navio from "../navio/src/index.js";
```

## What we want to explore

Currently, `computeRepresentatives()` in `navio/src/navio.js` selects rows at regular intervals based on the number of records and the available space: it takes the first row of each block in the current ordering.

The goal is to add alternative strategies for row selection when the available space is insufficient to show all the data.

## To run the project

After downloading or cloning the repository, install dependencies from the project root:

```sh
npm install
```

Navio is configured as an npm workspace, so this single command installs dependencies for both the app and `navio/`. Vite imports Navio's source directly, so no separate Navio build is needed.

Then start the development server from the project root:

```sh
npm run dev
```

## Dataset utilizado

Para las pruebas se utiliza el conjunto de datos
[TMDB 5000 Movie Dataset](https://www.kaggle.com/datasets/tmdb/tmdb-movie-metadata),
que contiene información de 4.803 películas.

Fuente de los datos: [The Movie Database (TMDB)](https://www.themoviedb.org/).

Este dataset se utiliza con fines académicos en el desarrollo
y evaluación de estrategias de selección de representantes en Navio.