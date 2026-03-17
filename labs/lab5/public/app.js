const API_BASE_URL = 'https://www.themealdb.com/api/json/v1/1';
const { buildRequestPayload, clampIngredients, createSummarySentence, formatScore, normalizeEntry, renderIngredientText, toTitleCase } = window.PantryCompassUI;

const state = {
  ingredients: [],
  ingredientOptions: [],
  loading: false
};

const elements = {
  addIngredientButton: document.querySelector('#add-ingredient-button'),
  areaSelect: document.querySelector('#area-select'),
  categorySelect: document.querySelector('#category-select'),
  errorPanel: document.querySelector('#error-panel'),
  ingredientChipList: document.querySelector('#ingredient-chip-list'),
  ingredientInput: document.querySelector('#ingredient-input'),
  ingredientSuggestions: document.querySelector('#ingredient-suggestions'),
  loadingPanel: document.querySelector('#loading-panel'),
  recipeCardTemplate: document.querySelector('#recipe-card-template'),
  recipeForm: document.querySelector('#recipe-form'),
  resetButton: document.querySelector('#reset-button'),
  resultsGrid: document.querySelector('#results-grid'),
  resultsSummary: document.querySelector('#results-summary'),
  statusBanner: document.querySelector('#status-banner'),
  summaryDetails: document.querySelector('#summary-details'),
  summaryHeadline: document.querySelector('#summary-headline'),
  submitButton: document.querySelector('#submit-button')
};

async function fetchClientData(path) {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    headers: {
      Accept: 'application/json'
    }
  });

  if (!response.ok) {
    throw new Error(`Unable to load filter data (${response.status}).`);
  }

  return response.json();
}

function setLoading(nextLoading) {
  state.loading = nextLoading;
  elements.loadingPanel.hidden = !nextLoading;
  elements.submitButton.disabled = nextLoading;
  elements.addIngredientButton.disabled = nextLoading;
  elements.statusBanner.textContent = nextLoading
    ? 'Fetching recipe candidates and checking your dietary filters.'
    : elements.statusBanner.textContent;
}

function setStatus(message) {
  elements.statusBanner.textContent = message;
}

function setError(message) {
  elements.errorPanel.hidden = !message;
  elements.errorPanel.textContent = message || '';
}

function populateSelect(selectElement, values, defaultLabel) {
  selectElement.innerHTML = '';

  const firstOption = document.createElement('option');
  firstOption.value = '';
  firstOption.textContent = defaultLabel;
  selectElement.append(firstOption);

  values.forEach((value) => {
    const option = document.createElement('option');
    option.value = value;
    option.textContent = value;
    selectElement.append(option);
  });
}

function renderIngredientSuggestions() {
  elements.ingredientSuggestions.innerHTML = '';
  state.ingredientOptions.forEach((ingredient) => {
    const option = document.createElement('option');
    option.value = ingredient;
    elements.ingredientSuggestions.append(option);
  });
}

function renderIngredientChips() {
  elements.ingredientChipList.innerHTML = '';

  if (state.ingredients.length === 0) {
    const empty = document.createElement('p');
    empty.className = 'empty-chip-state';
    empty.textContent = 'No ingredients added yet.';
    elements.ingredientChipList.append(empty);
    return;
  }

  state.ingredients.forEach((ingredient) => {
    const chip = document.createElement('button');
    chip.type = 'button';
    chip.className = 'chip';
    chip.textContent = `${toTitleCase(ingredient)} ×`;
    chip.setAttribute('aria-label', `Remove ${toTitleCase(ingredient)}`);
    chip.addEventListener('click', () => {
      state.ingredients = state.ingredients.filter((value) => value !== ingredient);
      renderIngredientChips();
      setStatus(`Removed ${toTitleCase(ingredient)}. ${renderIngredientText(state.ingredients)}`);
    });
    elements.ingredientChipList.append(chip);
  });
}

function addIngredient(rawValue) {
  const normalized = normalizeEntry(rawValue);
  if (!normalized) {
    setError('Enter an ingredient before adding it to the pantry list.');
    return;
  }

  const nextIngredients = clampIngredients([...state.ingredients, normalized]);
  const alreadyPresent = state.ingredients.includes(normalized);

  if (alreadyPresent) {
    setError(`${toTitleCase(normalized)} is already in the pantry list.`);
    return;
  }

  if (nextIngredients.length === state.ingredients.length) {
    setError('You can add up to four ingredients. Remove one before adding another.');
    return;
  }

  state.ingredients = nextIngredients;
  elements.ingredientInput.value = '';
  setError('');
  renderIngredientChips();
  setStatus(`Added ${toTitleCase(normalized)}. ${renderIngredientText(state.ingredients)}`);
}

function createRecipeCard(recipe) {
  const fragment = elements.recipeCardTemplate.content.cloneNode(true);
  const card = fragment.querySelector('.recipe-card');
  const image = fragment.querySelector('.recipe-image');
  const meta = fragment.querySelector('.recipe-meta');
  const score = fragment.querySelector('.recipe-score');
  const title = fragment.querySelector('.recipe-title');
  const reasons = fragment.querySelector('.recipe-reasons');
  const diets = fragment.querySelector('.recipe-diets');
  const matchedCopy = fragment.querySelector('.matched-copy');
  const missingCopy = fragment.querySelector('.missing-copy');
  const instructions = fragment.querySelector('.recipe-instructions');
  const links = fragment.querySelector('.recipe-links');

  image.src = recipe.image;
  image.alt = `${recipe.title} plated meal`;
  meta.textContent = `${recipe.area || 'Global'} · ${recipe.category || 'Recipe'}`;
  score.textContent = formatScore(recipe.score);
  title.textContent = recipe.title;
  reasons.textContent = recipe.reasons.join(' · ');
  matchedCopy.textContent = recipe.matchedIngredients.length > 0
    ? recipe.matchedIngredients.map(toTitleCase).join(', ')
    : 'No exact pantry overlaps, but the broader filters still matched.';
  missingCopy.textContent = recipe.missingIngredients.length > 0
    ? recipe.missingIngredients.map(toTitleCase).join(', ')
    : 'No additional ingredients listed.';
  instructions.textContent = recipe.instructions || 'Instructions were not provided by the API.';

  recipe.compatibleDiets.forEach((diet) => {
    const item = document.createElement('li');
    item.className = 'pill';
    item.textContent = diet;
    diets.append(item);
  });

  if (recipe.sourceUrl) {
    const sourceLink = document.createElement('a');
    sourceLink.href = recipe.sourceUrl;
    sourceLink.target = '_blank';
    sourceLink.rel = 'noreferrer';
    sourceLink.textContent = 'Source recipe';
    links.append(sourceLink);
  }

  if (recipe.youtubeUrl) {
    const videoLink = document.createElement('a');
    videoLink.href = recipe.youtubeUrl;
    videoLink.target = '_blank';
    videoLink.rel = 'noreferrer';
    videoLink.textContent = 'Video walkthrough';
    links.append(videoLink);
  }

  if (links.children.length === 0) {
    const fallback = document.createElement('span');
    fallback.textContent = 'No external links provided for this recipe.';
    links.append(fallback);
  }

  return card;
}

function renderResults(payload) {
  elements.resultsGrid.innerHTML = '';
  elements.resultsSummary.hidden = false;
  elements.summaryHeadline.textContent = payload.summary.headline;
  elements.summaryDetails.textContent = payload.summary.details;
  setStatus(createSummarySentence(payload.summary));

  if (!payload.results || payload.results.length === 0) {
    const empty = document.createElement('article');
    empty.className = 'empty-results';
    empty.innerHTML = '<h3>No direct matches</h3><p>Try widening your filters or swapping one ingredient for another pantry item.</p>';
    elements.resultsGrid.append(empty);
    return;
  }

  payload.results.forEach((recipe) => {
    elements.resultsGrid.append(createRecipeCard(recipe));
  });
}

async function loadFilterData() {
  try {
    const [areas, categories, ingredients] = await Promise.all([
      fetchClientData('/list.php?a=list'),
      fetchClientData('/list.php?c=list'),
      fetchClientData('/list.php?i=list')
    ]);

    populateSelect(
      elements.areaSelect,
      (areas.meals || []).map((item) => item.strArea).sort((left, right) => left.localeCompare(right)),
      'Any cuisine'
    );
    populateSelect(
      elements.categorySelect,
      (categories.meals || []).map((item) => item.strCategory).sort((left, right) => left.localeCompare(right)),
      'Any meal style'
    );

    state.ingredientOptions = (ingredients.meals || [])
      .map((item) => item.strIngredient)
      .filter(Boolean)
      .map((ingredient) => ingredient.trim())
      .sort((left, right) => left.localeCompare(right));
    renderIngredientSuggestions();
    setStatus('Filter data loaded. Add pantry ingredients or choose a cuisine to begin.');
  } catch (error) {
    setError('The filter controls could not load from TheMealDB. You can still try refreshing the page.');
    setStatus('Some client-side API data failed to load.');
  }
}

async function handleSubmit(event) {
  event.preventDefault();
  setError('');
  setLoading(true);

  const payload = buildRequestPayload({
    ingredients: state.ingredients,
    diet: document.querySelector('#diet-select').value,
    area: elements.areaSelect.value,
    category: elements.categorySelect.value
  });

  try {
    const response = await fetch('/api/recommendations', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json'
      },
      body: JSON.stringify(payload)
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || 'Unable to fetch recommendations.');
    }

    renderResults(data);
  } catch (error) {
    elements.resultsSummary.hidden = true;
    elements.resultsGrid.innerHTML = '';
    setError(error.message || 'Something went wrong while generating recommendations.');
    setStatus('Recommendation request failed.');
  } finally {
    setLoading(false);
  }
}

function resetForm() {
  state.ingredients = [];
  document.querySelector('#diet-select').value = 'any';
  elements.areaSelect.value = '';
  elements.categorySelect.value = '';
  elements.ingredientInput.value = '';
  elements.resultsGrid.innerHTML = '';
  elements.resultsSummary.hidden = true;
  setError('');
  renderIngredientChips();
  setStatus('Filters reset. Build a new meal brief.');
}

function handleIngredientInputKeydown(event) {
  if (event.key === 'Enter') {
    event.preventDefault();
    addIngredient(elements.ingredientInput.value);
  }
}

function bindEvents() {
  elements.addIngredientButton.addEventListener('click', () => addIngredient(elements.ingredientInput.value));
  elements.ingredientInput.addEventListener('keydown', handleIngredientInputKeydown);
  elements.recipeForm.addEventListener('submit', handleSubmit);
  elements.resetButton.addEventListener('click', resetForm);
}

function init() {
  renderIngredientChips();
  bindEvents();
  loadFilterData();
}

init();
