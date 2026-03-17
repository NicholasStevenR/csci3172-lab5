(function attachHelpers(globalScope) {
  function normalizeEntry(value) {
    return String(value || '')
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9\s-]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function toTitleCase(value) {
    return String(value || '')
      .split(/\s+/)
      .filter(Boolean)
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
      .join(' ');
  }

  function clampIngredients(ingredients) {
    const unique = [];

    ingredients.forEach((ingredient) => {
      const normalized = normalizeEntry(ingredient);
      if (normalized && !unique.includes(normalized) && unique.length < 4) {
        unique.push(normalized);
      }
    });

    return unique;
  }

  function buildRequestPayload(state) {
    return {
      ingredients: clampIngredients(state.ingredients || []),
      diet: state.diet || 'any',
      area: toTitleCase(normalizeEntry(state.area || '')),
      category: toTitleCase(normalizeEntry(state.category || ''))
    };
  }

  function renderIngredientText(ingredients) {
    if (!ingredients || ingredients.length === 0) {
      return 'No pantry ingredients selected.';
    }

    return ingredients.map(toTitleCase).join(', ');
  }

  function createSummarySentence(summary) {
    if (!summary || !summary.headline) {
      return 'Recommendations will appear here.';
    }

    return `${summary.headline}. ${summary.details}`.trim();
  }

  function formatScore(score) {
    return `${Math.round(score)} pts`;
  }

  const helpers = {
    buildRequestPayload,
    clampIngredients,
    createSummarySentence,
    formatScore,
    normalizeEntry,
    renderIngredientText,
    toTitleCase
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = helpers;
  }

  globalScope.PantryCompassUI = helpers;
}(typeof window !== 'undefined' ? window : globalThis));
