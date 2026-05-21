const pokemonList = document.getElementById("pokemonList");
const loadingMessage = document.getElementById("loadingMessage");
const endMessage = document.getElementById("endMessage");
const errorMessage = document.getElementById("errorMessage");
const loadMoreBtn = document.getElementById("loadMoreBtn");
const spinner = document.getElementById("spinner");

let currentOffset = 0;
const limit = 6;
let totalPokemonCount = 999999;
let currentlyLoading = false;

// Capitalize the first letter of a word
function capitalizeWord(word) {
  return word.charAt(0).toUpperCase() + word.slice(1);
}

function getPokemonStat(pokemon, statName) {
  const foundStat = pokemon.stats.find((s) => s.stat.name === statName);
  return foundStat ? foundStat.base_stat : "N/A";
}

function getPokemonTypes(pokemon) {
  return pokemon.types.map((typeEntry) => capitalizeWord(typeEntry.type.name));
}

function getPokemonAbilities(pokemon) {
  return pokemon.abilities.map((abilityEntry) =>
    capitalizeWord(abilityEntry.ability.name.replaceAll("-", " ")),
  );
}

// Create a card element for a pokemon and add it to the page
function addPokemonCardToPage(pokemon) {
  const imageUrl =
    pokemon.sprites.other?.["official-artwork"]?.front_default ||
    pokemon.sprites.front_default;
  const types = getPokemonTypes(pokemon);
  const abilities = getPokemonAbilities(pokemon);

  const cardColumn = document.createElement("div");
  cardColumn.className = "col-12 col-sm-6 col-lg-4";

  const hp = getPokemonStat(pokemon, "hp");
  const atk = getPokemonStat(pokemon, "attack");
  const def = getPokemonStat(pokemon, "defense");
  const abilityLabel = abilities.slice(0, 2).join(" · ") || "Unknown";
  const typeMarkup = types
    .map((typeName) => `<span class="hover-type">${typeName}</span>`)
    .join("");

  cardColumn.innerHTML = `
        <div class="card h-100 shadow-sm border-0">
            <div class="hover-wrap">
              <img src="${imageUrl}" class="card-img-top p-3 pokemon-image" alt="${pokemon.name}" loading="lazy">
              <div class="hover-overlay">
                <div class="hover-title">${capitalizeWord(pokemon.name)}</div>
                <div class="hover-subtitle">${pokemon.id.toString().padStart(3, "0")} · ${pokemon.base_experience} XP</div>
                <div class="hover-types">${typeMarkup}</div>
                <div class="hover-stats">
                  <div class="hover-stat">HP: ${hp}</div>
                  <div class="hover-stat">ATK: ${atk}</div>
                  <div class="hover-stat">DEF: ${def}</div>
                </div>
                <div class="hover-subtitle mt-3 mb-0">${abilityLabel}</div>
              </div>
            </div>
            <div class="card-body text-center">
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
  if (loadMoreBtn) {
    loadMoreBtn.disabled = true;
    loadMoreBtn.textContent = "Loading...";
  }
  if (spinner) spinner.classList.remove("d-none");

  await new Promise((resolve) => setTimeout(resolve, 1000));

  try {
    const response = await fetch(
      `https://pokeapi.co/api/v2/pokemon?offset=${currentOffset}&limit=${limit}`,
    );
    if (!response.ok) {
      throw new Error("Could not load pokemon list");
    }

    const listData = await response.json();
    totalPokemonCount = listData.count;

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
      if (loadMoreBtn) {
        loadMoreBtn.disabled = true;
        loadMoreBtn.textContent = "No More Pokemon";
      }
    } else if (loadMoreBtn) {
      loadMoreBtn.disabled = false;
      loadMoreBtn.textContent = "Load More";
    }
  } catch (error) {
    console.error(error);
    errorMessage.classList.remove("d-none");
    if (loadMoreBtn) {
      loadMoreBtn.disabled = false;
      loadMoreBtn.textContent = "Load More";
    }
  } finally {
    loadingMessage.classList.add("d-none");
    if (spinner) spinner.classList.add("d-none");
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

// window.addEventListener("scroll", checkIfNearBottom);

// Wire up the Load More button to load more pokemon and show the spinner
document.addEventListener("DOMContentLoaded", () => {
  if (loadMoreBtn) {
    loadMoreBtn.addEventListener("click", () => {
      // small UX: hide error/end messages and show spinner immediately
      errorMessage.classList.add("d-none");
      endMessage.classList.add("d-none");
      if (spinner) spinner.classList.remove("d-none");
      loadMorePokemon();
    });
  }

  // load first page on initial page load
  loadMorePokemon();
});
