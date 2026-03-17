const API_BASE_URL = 'https://www.themealdb.com/api/json/v1/1';
const CACHE_TTL_MS = 10 * 60 * 1000;
const DETAIL_SAMPLE_SIZE = 15;
const MAX_SELECTED_INGREDIENTS = 4;

const DIET_LABELS = {
  any: 'No restriction',
  vegetarian: 'Vegetarian',
  vegan: 'Vegan',
  glutenFree: 'Gluten-free',
  dairyFree: 'Dairy-free'
};

const FOOD_RULES = {
  meat: [
    'beef', 'chicken', 'lamb', 'pork', 'ham', 'bacon', 'sausage', 'turkey', 'duck', 'goat',
    'veal', 'salami', 'pepperoni', 'prosciutto', 'mince', 'meat', 'chorizo'
  ],
  seafood: [
    'fish', 'salmon', 'tuna', 'shrimp', 'prawn', 'anchovy', 'sardine', 'mackerel', 'cod',
    'crab', 'lobster', 'clam', 'mussel', 'oyster', 'squid', 'octopus'
  ],
  dairy: [
    'milk', 'cream', 'cheese', 'butter', 'yogurt', 'yoghurt', 'ghee', 'paneer', 'custard',
    'mozzarella', 'parmesan', 'feta', 'cream cheese'
  ],
  egg: ['egg', 'eggs', 'mayonnaise', 'mayo'],
  honey: ['honey'],
  gluten: [
    'flour', 'wheat', 'bread', 'breadcrumbs', 'pasta', 'spaghetti', 'noodle', 'soy sauce',
    'barley', 'beer', 'couscous', 'bulgur', 'cracker', 'biscuit', 'tortilla', 'lasagne'
  ]
};

const cache = new Map();

function normalizeText(value) {
  return String(value || '')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function titleCase(value) {
  return String(value || '')
    .split(/\s+/)
    .filter(Boolean)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(' ');
}

function uniqueStrings(values) {
  return [...new Set(values.filter(Boolean))];
}

function parseIngredients(rawIngredients) {
  if (Array.isArray(rawIngredients)) {
    return uniqueStrings(
      rawIngredients
        .map(normalizeText)
        .filter(Boolean)
    );
  }

  if (typeof rawIngredients === 'string') {
    return uniqueStrings(
      rawIngredients
        .split(',')
        .map(normalizeText)
        .filter(Boolean)
    );
  }

  return [];
}

function extractMealIngredients(meal) {
  const ingredients = [];

  for (let index = 1; index <= 20; index += 1) {
    const ingredient = normalizeText(meal[`strIngredient${index}`]);
    const measure = String(meal[`strMeasure${index}`] || '').trim();

    if (ingredient) {
      ingredients.push({
        ingredient,
        displayName: titleCase(ingredient),
        measure
      });
    }
  }

  return ingredients;
}

function containsAny(ingredientList, keywords) {
  return ingredientList.some((item) => keywords.some((keyword) => item.ingredient.includes(keyword)));
}

function classifyMeal(meal) {
  const ingredients = extractMealIngredients(meal);

  const hasMeat = containsAny(ingredients, FOOD_RULES.meat);
  const hasSeafood = containsAny(ingredients, FOOD_RULES.seafood);
  const hasDairy = containsAny(ingredients, FOOD_RULES.dairy);
  const hasEgg = containsAny(ingredients, FOOD_RULES.egg);
  const hasHoney = containsAny(ingredients, FOOD_RULES.honey);
  const hasGluten = containsAny(ingredients, FOOD_RULES.gluten);
  const category = normalizeText(meal.strCategory);

  const vegetarian = !hasMeat && !hasSeafood;
  const vegan = vegetarian && !hasDairy && !hasEgg && !hasHoney;
  const glutenFree = !hasGluten;
  const dairyFree = !hasDairy;

  return {
    ingredients,
    flags: {
      vegetarian: vegetarian || category === 'vegetarian',
      vegan,
      glutenFree,
      dairyFree
    }
  };
}

function passesDietaryFilter(meal, diet) {
  if (!diet || diet === 'any') {
    return true;
  }

  const { flags } = classifyMeal(meal);
  return Boolean(flags[diet]);
}

function summarizeDietCompatibility(meal) {
  const { flags } = classifyMeal(meal);
  return Object.entries(flags)
    .filter(([, allowed]) => allowed)
    .map(([diet]) => DIET_LABELS[diet]);
}

function createCacheKey(path) {
  return path;
}

async function fetchJson(path) {
  const cacheKey = createCacheKey(path);
  const cached = cache.get(cacheKey);

  if (cached && cached.expiresAt > Date.now()) {
    return cached.data;
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    headers: {
      Accept: 'application/json'
    }
  });

  if (!response.ok) {
    throw new Error(`MealDB request failed with status ${response.status}`);
  }

  const data = await response.json();
  cache.set(cacheKey, {
    data,
    expiresAt: Date.now() + CACHE_TTL_MS
  });

  return data;
}

async function fetchMealsForIngredient(ingredient) {
  const data = await fetchJson(`/filter.php?i=${encodeURIComponent(ingredient)}`);
  return data.meals || [];
}

async function fetchMealsForCategory(category) {
  const data = await fetchJson(`/filter.php?c=${encodeURIComponent(category)}`);
  return data.meals || [];
}

async function fetchMealsForArea(area) {
  const data = await fetchJson(`/filter.php?a=${encodeURIComponent(area)}`);
  return data.meals || [];
}

async function fetchMealDetails(id) {
  const data = await fetchJson(`/lookup.php?i=${encodeURIComponent(id)}`);
  return data.meals ? data.meals[0] : null;
}

function computeBaseScores(candidateMap, sourceMeals, scoreKey, scoreValue) {
  sourceMeals.forEach((meal) => {
    const existing = candidateMap.get(meal.idMeal) || {
      idMeal: meal.idMeal,
      strMeal: meal.strMeal,
      strMealThumb: meal.strMealThumb,
      ingredientHits: 0,
      categoryHit: false,
      areaHit: false,
      sourceWeight: 0
    };

    existing[scoreKey] = scoreValue === true ? true : (existing[scoreKey] || 0) + scoreValue;
    existing.sourceWeight += scoreKey === 'ingredientHits' ? 4 : 2;
    candidateMap.set(meal.idMeal, existing);
  });
}

function scoreMeal(meal, query, candidateMeta) {
  const classification = classifyMeal(meal);
  const mealIngredients = classification.ingredients.map((item) => item.ingredient);
  const matchedIngredients = query.ingredients.filter((ingredient) =>
    mealIngredients.some((mealIngredient) => mealIngredient.includes(ingredient))
  );
  const missingIngredients = mealIngredients
    .filter((ingredient) => !matchedIngredients.includes(ingredient))
    .slice(0, 6);

  let score = candidateMeta.sourceWeight;
  score += matchedIngredients.length * 6;

  if (query.area && normalizeText(meal.strArea) === normalizeText(query.area)) {
    score += 4;
  }

  if (query.category && normalizeText(meal.strCategory) === normalizeText(query.category)) {
    score += 4;
  }

  if (query.diet && query.diet !== 'any' && classification.flags[query.diet]) {
    score += 5;
  }

  const reasons = [];
  if (matchedIngredients.length > 0) {
    reasons.push(`${matchedIngredients.length} pantry ingredient match${matchedIngredients.length === 1 ? '' : 'es'}`);
  }
  if (query.diet && query.diet !== 'any' && classification.flags[query.diet]) {
    reasons.push(`Fits the ${DIET_LABELS[query.diet].toLowerCase()} filter`);
  }
  if (query.area && normalizeText(meal.strArea) === normalizeText(query.area)) {
    reasons.push(`Cuisine match: ${meal.strArea}`);
  }
  if (query.category && normalizeText(meal.strCategory) === normalizeText(query.category)) {
    reasons.push(`Meal style match: ${meal.strCategory}`);
  }

  return {
    id: meal.idMeal,
    title: meal.strMeal,
    image: meal.strMealThumb,
    category: meal.strCategory,
    area: meal.strArea,
    tags: meal.strTags ? meal.strTags.split(',').map((tag) => tag.trim()).filter(Boolean) : [],
    instructions: meal.strInstructions,
    sourceUrl: meal.strSource || '',
    youtubeUrl: meal.strYoutube || '',
    ingredients: classification.ingredients,
    matchedIngredients,
    missingIngredients,
    compatibleDiets: summarizeDietCompatibility(meal),
    reasons: reasons.length > 0 ? reasons : ['General recommendation based on your selected filters'],
    score
  };
}

function buildSummary(query, results) {
  const top = results[0];
  const parts = [];

  if (query.ingredients.length > 0) {
    parts.push(`${query.ingredients.length} pantry ingredient${query.ingredients.length === 1 ? '' : 's'}`);
  }
  if (query.diet && query.diet !== 'any') {
    parts.push(DIET_LABELS[query.diet]);
  }
  if (query.area) {
    parts.push(`${query.area} cuisine`);
  }
  if (query.category) {
    parts.push(`${query.category} meals`);
  }

  return {
    headline: top
      ? `Best match: ${top.title}`
      : 'No direct match found',
    details: parts.length > 0
      ? `Recommendations generated using ${parts.join(', ')}.`
      : 'Recommendations generated from the filters you selected.'
  };
}

function validateRecommendationQuery(payload) {
  const ingredients = parseIngredients(payload.ingredients);
  const category = titleCase(normalizeText(payload.category));
  const area = titleCase(normalizeText(payload.area));
  const diet = Object.hasOwn(DIET_LABELS, payload.diet) ? payload.diet : 'any';

  if (ingredients.length === 0 && !category && !area) {
    return {
      ok: false,
      error: 'Add at least one ingredient, cuisine, or meal style before requesting recommendations.'
    };
  }

  return {
    ok: true,
    value: {
      ingredients: ingredients.slice(0, MAX_SELECTED_INGREDIENTS),
      category,
      area,
      diet
    }
  };
}

async function recommendRecipes(query) {
  const candidateMap = new Map();

  const ingredientResults = await Promise.all(
    query.ingredients.map(async (ingredient) => ({
      ingredient,
      meals: await fetchMealsForIngredient(ingredient)
    }))
  );

  ingredientResults.forEach(({ meals }) => computeBaseScores(candidateMap, meals, 'ingredientHits', 1));

  if (query.category) {
    const categoryMeals = await fetchMealsForCategory(query.category);
    computeBaseScores(candidateMap, categoryMeals, 'categoryHit', true);
  }

  if (query.area) {
    const areaMeals = await fetchMealsForArea(query.area);
    computeBaseScores(candidateMap, areaMeals, 'areaHit', true);
  }

  const rankedCandidates = [...candidateMap.values()]
    .sort((left, right) => {
      if (right.sourceWeight !== left.sourceWeight) {
        return right.sourceWeight - left.sourceWeight;
      }
      return left.strMeal.localeCompare(right.strMeal);
    })
    .slice(0, DETAIL_SAMPLE_SIZE);

  if (rankedCandidates.length === 0) {
    return {
      results: [],
      summary: buildSummary(query, [])
    };
  }

  const details = await Promise.all(
    rankedCandidates.map(async (candidate) => ({
      candidate,
      meal: await fetchMealDetails(candidate.idMeal)
    }))
  );

  const filtered = details
    .filter(({ meal }) => meal && passesDietaryFilter(meal, query.diet))
    .map(({ candidate, meal }) => scoreMeal(meal, query, candidate))
    .sort((left, right) => right.score - left.score || left.title.localeCompare(right.title))
    .slice(0, 3);

  return {
    results: filtered,
    summary: buildSummary(query, filtered)
  };
}

module.exports = {
  API_BASE_URL,
  DIET_LABELS,
  classifyMeal,
  extractMealIngredients,
  normalizeText,
  parseIngredients,
  passesDietaryFilter,
  recommendRecipes,
  summarizeDietCompatibility,
  titleCase,
  validateRecommendationQuery
};
