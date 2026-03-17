const test = require('node:test');
const assert = require('node:assert/strict');
const {
  classifyMeal,
  parseIngredients,
  passesDietaryFilter,
  validateRecommendationQuery
} = require('../src/recipeService');

test('parseIngredients normalizes, deduplicates, and removes blanks', () => {
  assert.deepEqual(parseIngredients([' Tomato ', 'tomato', '', 'Chickpeas']), ['tomato', 'chickpeas']);
});

test('validateRecommendationQuery requires at least one search criterion', () => {
  const result = validateRecommendationQuery({ ingredients: [], diet: 'vegetarian' });
  assert.equal(result.ok, false);
  assert.match(result.error, /Add at least one ingredient/i);
});

test('validateRecommendationQuery caps ingredient count and normalizes values', () => {
  const result = validateRecommendationQuery({
    ingredients: ['Tomato', 'Chickpeas', 'Spinach', 'Lemon', 'Garlic'],
    area: 'italian',
    category: 'seafood',
    diet: 'glutenFree'
  });

  assert.equal(result.ok, true);
  assert.deepEqual(result.value.ingredients, ['tomato', 'chickpeas', 'spinach', 'lemon']);
  assert.equal(result.value.area, 'Italian');
  assert.equal(result.value.category, 'Seafood');
  assert.equal(result.value.diet, 'glutenFree');
});

test('classifyMeal detects vegetarian and dairy-free meals', () => {
  const meal = {
    strIngredient1: 'Chickpeas',
    strIngredient2: 'Tomato',
    strIngredient3: 'Olive Oil',
    strIngredient4: '',
    strCategory: 'Vegetarian'
  };

  const result = classifyMeal(meal);
  assert.equal(result.flags.vegetarian, true);
  assert.equal(result.flags.dairyFree, true);
  assert.equal(result.flags.vegan, true);
});

test('passesDietaryFilter rejects meals that conflict with selected diet', () => {
  const meal = {
    strIngredient1: 'Chicken Breast',
    strIngredient2: 'Butter',
    strIngredient3: 'Pasta',
    strIngredient4: '',
    strCategory: 'Chicken'
  };

  assert.equal(passesDietaryFilter(meal, 'vegetarian'), false);
  assert.equal(passesDietaryFilter(meal, 'dairyFree'), false);
  assert.equal(passesDietaryFilter(meal, 'glutenFree'), false);
});
