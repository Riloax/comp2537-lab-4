const pokemonList = document.getElementById("pokemonList");
const loadingMessage = document.getElementById("loadingMessage");
const endMessage = document.getElementById("endMessage");
const errorMessage = document.getElementById("errorMessage");

let currentOffset = 0;
const limit = 12;
let totalPokemonCount = 999999;
let currentlyLoading = false;

// Capitalize the first letter of a word
function capitalizeWord(word) {
  return word.charAt(0).toUpperCase() + word.slice(1);
}

// Create a card element for a pokemon and add it to the page
function addPokemonCardToPage(pokemon) {
  const imageUrl =
    pokemon.sprites.other["official-artwork"].front_default ||
    pokemon.sprites.front_default;

  const cardColumn = document.createElement("div");
  cardColumn.className = "col-12 col-sm-6 col-lg-4";

  cardColumn.innerHTML = `
        <div class="card h-100 shadow-sm border-0">
            <img src="${imageUrl}" class="card-img-top p-3" alt="${pokemon.name}" loading="lazy" style="height: 260px; object-fit: contain; background-color: #f8f9fa;">
            <div class="card-body text-center">
                <h2 class="h5 mb-1">${capitalizeWord(pokemon.name)}</h2>
                <p class="text-secondary mb-0">#${String(pokemon.id).padStart(4, "0")}</p>
            </div>
        </div>
    `;

  pokemonList.appendChild(cardColumn);
}

// Load more pokemon from the API and add them to the page
async function loadMorePokemon() {
  if (currentlyLoading) {
    return;
  }

  if (currentOffset >= totalPokemonCount) {
    return;
  }

  currentlyLoading = true;
  errorMessage.classList.add("d-none");
  loadingMessage.classList.remove("d-none");

  try {
    // Step 1: get a small list (name + URL)
    const response = await fetch(
      `https://pokeapi.co/api/v2/pokemon?offset=${currentOffset}&limit=${limit}`,
    );
    if (!response.ok) {
      throw new Error("Could not load pokemon list");
    }

    const listData = await response.json();
    totalPokemonCount = listData.count;

    // Step 2: for each pokemon, get full detail (id + image)
    for (const item of listData.results) {
      const detailResponse = await fetch(item.url);
      if (!detailResponse.ok) {
        throw new Error("Could not load pokemon details");
      }

      const detailData = await detailResponse.json();
      addPokemonCardToPage(detailData);
    }

    currentOffset = currentOffset + listData.results.length;

    if (currentOffset >= totalPokemonCount) {
      endMessage.classList.remove("d-none");
    }
  } catch (error) {
    console.error(error);
    errorMessage.classList.remove("d-none");
  } finally {
    loadingMessage.classList.add("d-none");
    currentlyLoading = false;
  }
}

// Check if user has scrolled near the bottom of the page, and if so, load more pokemon
function checkIfNearBottom() {
  const scrollTop =
    document.documentElement.scrollTop || document.body.scrollTop;
  const scrollHeight =
    document.documentElement.scrollHeight || document.body.scrollHeight;
  const clientHeight =
    document.documentElement.clientHeight || document.body.clientHeight;

  const buffer = 120;
  if (scrollTop + clientHeight + buffer >= scrollHeight) {
    loadMorePokemon();
  }
}

// Attach scroll event listener to load more pokemon when user scrolls near the bottom
window.addEventListener("scroll", checkIfNearBottom);
loadMorePokemon();
