const test = require('node:test');
const assert = require('node:assert/strict');
const {
  buildRequestPayload,
  clampIngredients,
  createSummarySentence,
  renderIngredientText
} = require('../public/scripts/ui-helpers.js');

test('clampIngredients deduplicates and limits pantry items', () => {
  assert.deepEqual(
    clampIngredients(['Tomato', 'tomato', 'Lime', 'Beans', 'Rice', 'Garlic']),
    ['tomato', 'lime', 'beans', 'rice']
  );
});

test('buildRequestPayload normalizes UI state into API payload', () => {
  assert.deepEqual(
    buildRequestPayload({
      ingredients: [' Tomato ', 'beans'],
      diet: 'vegan',
      area: 'mexican',
      category: 'starter'
    }),
    {
      ingredients: ['tomato', 'beans'],
      diet: 'vegan',
      area: 'Mexican',
      category: 'Starter'
    }
  );
});

test('renderIngredientText produces readable pantry copy', () => {
  assert.equal(renderIngredientText(['tomato', 'white fish']), 'Tomato, White Fish');
});

test('createSummarySentence merges headline and details', () => {
  assert.equal(
    createSummarySentence({ headline: 'Best match: Ratatouille', details: 'Recommendations generated using 2 pantry ingredients.' }),
    'Best match: Ratatouille. Recommendations generated using 2 pantry ingredients.'
  );
});
