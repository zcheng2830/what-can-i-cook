import { useState, useEffect, useMemo } from 'react'

const STORAGE_INGREDIENTS = 'ingredients_v1'
const STORAGE_HISTORY = 'history_v1'

function loadIngredients() {
  try {
    const raw = localStorage.getItem(STORAGE_INGREDIENTS)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

function saveToStorage(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {
    // Storage can be unavailable in private browsing or when quota is exceeded.
  }
}

function saveIngredients(list) {
  saveToStorage(STORAGE_INGREDIENTS, list)
}

function loadHistory() {
  try {
    const raw = localStorage.getItem(STORAGE_HISTORY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

function saveHistory(list) {
  saveToStorage(STORAGE_HISTORY, list)
}

function normalizeIngredient(s) {
  return String(s).trim().toLowerCase().replace(/\s+/g, ' ')
}

const RECIPES = [
  {
    name: 'Tomato Pasta',
    required: ['pasta', 'tomato', 'garlic'],
    optional: ['basil', 'olive oil', 'parmesan'],
    tags: ['vegetarian', 'italian'],
    minutes: 20,
    instructions: 'Boil pasta. Sauté garlic, add tomato and basil. Toss with pasta and parmesan.',
  },
  {
    name: 'Stir-Fry Vegetables',
    required: ['rice', 'soy sauce', 'vegetables'],
    optional: ['ginger', 'garlic', 'sesame oil'],
    tags: ['vegetarian', 'asian'],
    minutes: 15,
    instructions: 'Cook rice. Stir-fry vegetables with ginger and garlic. Add soy sauce and sesame oil.',
  },
  {
    name: 'Chicken Salad',
    required: ['chicken', 'lettuce', 'tomato'],
    optional: ['cucumber', 'olive oil', 'lemon'],
    tags: ['quick', 'healthy'],
    minutes: 15,
    instructions: 'Grill or poach chicken. Chop lettuce, tomato, cucumber. Dress with olive oil and lemon.',
  },
  {
    name: 'Scrambled Eggs',
    required: ['eggs', 'butter'],
    optional: ['milk', 'salt', 'pepper', 'cheese'],
    tags: ['vegetarian', 'quick'],
    minutes: 10,
    instructions: 'Beat eggs with milk. Melt butter, scramble eggs over low heat. Season and add cheese if desired.',
  },
  {
    name: 'Beef Tacos',
    required: ['beef', 'tortillas', 'lettuce'],
    optional: ['tomato', 'cheese', 'sour cream', 'lime'],
    tags: ['mexican'],
    minutes: 25,
    instructions: 'Brown beef with taco seasoning. Warm tortillas. Assemble with lettuce, tomato, cheese, sour cream, lime.',
  },
  {
    name: 'Lentil Soup',
    required: ['lentils', 'onion', 'carrot', 'vegetable broth'],
    optional: ['celery', 'garlic', 'cumin'],
    tags: ['vegetarian', 'soup'],
    minutes: 35,
    instructions: 'Sauté onion, carrot, celery, garlic. Add lentils and broth. Simmer until tender. Season with cumin.',
  },
  {
    name: 'Grilled Cheese',
    required: ['bread', 'cheese', 'butter'],
    optional: ['tomato'],
    tags: ['vegetarian', 'quick'],
    minutes: 10,
    instructions: 'Butter bread. Layer cheese (and tomato). Grill until golden on both sides.',
  },
  {
    name: 'Salmon with Rice',
    required: ['salmon', 'rice', 'lemon'],
    optional: ['dill', 'garlic', 'olive oil'],
    tags: ['healthy', 'seafood'],
    minutes: 30,
    instructions: 'Cook rice. Pan-fry or bake salmon with lemon, dill, garlic. Serve over rice.',
  },
  {
    name: 'Bean Burrito',
    required: ['beans', 'tortillas', 'rice'],
    optional: ['cheese', 'salsa', 'avocado', 'lime'],
    tags: ['vegetarian', 'mexican'],
    minutes: 20,
    instructions: 'Warm tortillas. Heat beans and rice. Fill with cheese, salsa, avocado. Squeeze lime.',
  },
  {
    name: 'Greek Salad',
    required: ['cucumber', 'tomato', 'feta', 'olive oil'],
    optional: ['onion', 'olives', 'oregano', 'lemon'],
    tags: ['vegetarian', 'quick'],
    minutes: 15,
    instructions: 'Chop cucumber and tomato. Add feta, olives, onion. Dress with olive oil, lemon, oregano.',
  },
  {
    name: 'Mushroom Risotto',
    required: ['rice', 'mushrooms', 'vegetable broth', 'parmesan'],
    optional: ['onion', 'garlic', 'white wine', 'butter'],
    tags: ['vegetarian', 'italian'],
    minutes: 40,
    instructions: 'Sauté mushrooms. Cook rice with broth gradually, stirring. Add parmesan and butter.',
  },
  {
    name: 'Omelette',
    required: ['eggs', 'butter'],
    optional: ['cheese', 'tomato', 'spinach', 'mushrooms'],
    tags: ['vegetarian', 'quick'],
    minutes: 12,
    instructions: 'Beat eggs. Melt butter, pour eggs. Add fillings when set. Fold and serve.',
  },
  {
    name: 'Spicy Noodles',
    required: ['noodles', 'soy sauce', 'garlic'],
    optional: ['chili', 'peanut butter', 'lime', 'vegetables'],
    tags: ['asian', 'quick'],
    minutes: 18,
    instructions: 'Cook noodles. Sauté garlic and chili. Toss with soy sauce, peanut butter, lime and vegetables.',
  },
  {
    name: 'Caprese Salad',
    required: ['tomato', 'mozzarella', 'basil', 'olive oil'],
    optional: ['balsamic', 'salt', 'pepper'],
    tags: ['vegetarian', 'quick', 'italian'],
    minutes: 10,
    instructions: 'Slice tomato and mozzarella. Layer with basil. Drizzle olive oil and balsamic. Season.',
  },
  {
    name: 'Chickpea Curry',
    required: ['chickpeas', 'tomato', 'onion', 'cumin'],
    optional: ['garlic', 'coconut milk', 'rice'],
    tags: ['vegetarian', 'indian'],
    minutes: 25,
    instructions: 'Sauté onion and garlic. Add tomato, cumin, chickpeas. Simmer with coconut milk. Serve with rice.',
  },
]

// All known ingredients from recipes (for spelling autocomplete)
const ALL_INGREDIENTS = [
  ...new Set(RECIPES.flatMap((r) => [...r.required, ...r.optional].map(normalizeIngredient))),
].sort()

function scoreRecipe(recipe, ingredientSet) {
  const matchedRequired = recipe.required.filter((r) => ingredientSet.has(normalizeIngredient(r))).length
  const matchedOptional = recipe.optional.filter((o) => ingredientSet.has(normalizeIngredient(o))).length
  const missingRequired = recipe.required.length - matchedRequired
  return {
    score: matchedRequired * 3 + matchedOptional,
    matchedRequired,
    matchedOptional,
    missingRequired,
    minutes: recipe.minutes,
  }
}

function recipeMatchesFilters(recipe, filters) {
  if (filters.vegetarian && !recipe.tags.includes('vegetarian')) return false
  if (filters.quick && recipe.minutes > 20) return false
  return true
}

function rankRecipes(recipes, ingredientSet, filters) {
  const list = recipes.filter((r) => recipeMatchesFilters(r, filters))

  const withScores = list.map((r) => ({
    recipe: r,
    ...scoreRecipe(r, ingredientSet),
  }))

  withScores.sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score
    if (a.missingRequired !== b.missingRequired) return a.missingRequired - b.missingRequired
    return a.minutes - b.minutes
  })

  return withScores
}

const MAX_SPELL_SUGGESTIONS = 8
const INGREDIENT_INPUT_ID = 'ingredient-combobox'
const SPELL_LISTBOX_ID = 'ingredient-suggestions'

function getSurprisePool(rankedRecipes) {
  const eligible = rankedRecipes.filter((r) => r.missingRequired <= 2)
  return eligible.length ? eligible : rankedRecipes
}

function pickSurpriseRecipe(rankedRecipes) {
  const pool = getSurprisePool(rankedRecipes)
  return pool[Math.floor(Math.random() * pool.length)] ?? null
}

function createHistoryEntry(recipeName) {
  return { name: recipeName, timestamp: Date.now() }
}

function App() {
  const [ingredients, setIngredients] = useState(loadIngredients())
  const [inputValue, setInputValue] = useState('')
  const [spellHighlightIndex, setSpellHighlightIndex] = useState(-1)
  const [showSpellDropdown, setShowSpellDropdown] = useState(true)
  const [resultMode, setResultMode] = useState(null)
  const [surpriseRecipeName, setSurpriseRecipeName] = useState(null)
  const [filterVegetarian, setFilterVegetarian] = useState(false)
  const [filterQuick, setFilterQuick] = useState(false)
  const [history, setHistory] = useState(loadHistory())

  useEffect(() => {
    saveIngredients(ingredients)
  }, [ingredients])

  const ingredientSet = useMemo(
    () => new Set(ingredients.map(normalizeIngredient)),
    [ingredients]
  )
  const filters = useMemo(
    () => ({
      vegetarian: filterVegetarian,
      quick: filterQuick,
    }),
    [filterVegetarian, filterQuick]
  )
  const rankedRecipes = useMemo(
    () => rankRecipes(RECIPES, ingredientSet, filters),
    [ingredientSet, filters]
  )

  const prefix = normalizeIngredient(inputValue)
  const spellSuggestions =
    prefix.length > 0
      ? ALL_INGREDIENTS.filter(
          (ing) => ing.startsWith(prefix) && !ingredientSet.has(ing)
        ).slice(0, MAX_SPELL_SUGGESTIONS)
      : []
  const spellDropdownOpen = showSpellDropdown && spellSuggestions.length > 0
  const activeSpellOptionId =
    spellHighlightIndex >= 0 && spellHighlightIndex < spellSuggestions.length
      ? `${SPELL_LISTBOX_ID}-${spellHighlightIndex}`
      : undefined
  const surpriseSuggestion =
    resultMode === 'surprise' && surpriseRecipeName
      ? rankedRecipes.find(({ recipe }) => recipe.name === surpriseRecipeName) ?? null
      : null
  const suggestions =
    resultMode === 'suggestions'
      ? rankedRecipes.slice(0, 3)
      : surpriseSuggestion
        ? [surpriseSuggestion]
        : []

  const handleInputChange = (e) => {
    setInputValue(e.target.value)
    setSpellHighlightIndex(-1)
    setShowSpellDropdown(true)
  }

  const applySpellSuggestion = (ing) => {
    setInputValue(ing)
    setSpellHighlightIndex(-1)
    setShowSpellDropdown(false)
  }

  const handleInputKeyDown = (e) => {
    if (e.key === 'Enter') {
      if (spellSuggestions.length > 0 && spellHighlightIndex >= 0 && spellHighlightIndex < spellSuggestions.length) {
        e.preventDefault()
        applySpellSuggestion(spellSuggestions[spellHighlightIndex])
        return
      }
      addIngredient()
      return
    }
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setSpellHighlightIndex((i) =>
        spellSuggestions.length ? Math.min(i + 1, spellSuggestions.length - 1) : -1
      )
      return
    }
    if (e.key === 'ArrowUp') {
      e.preventDefault()
      setSpellHighlightIndex((i) => Math.max(-1, i - 1))
      return
    }
    if (e.key === 'Escape') {
      setShowSpellDropdown(false)
      setSpellHighlightIndex(-1)
    }
  }

  const addIngredient = () => {
    const normalized = normalizeIngredient(inputValue)
    if (!normalized) return
    if (ingredientSet.has(normalized)) return
    setIngredients((prev) => [...prev, normalized])
    setInputValue('')
  }

  const removeIngredient = (item) => {
    setIngredients((prev) => prev.filter((x) => normalizeIngredient(x) !== normalizeIngredient(item)))
  }

  const clearAllIngredients = () => setIngredients([])

  const clearSurpriseIfFilteredOut = (nextFilters) => {
    if (resultMode !== 'surprise' || !surpriseRecipeName) return
    const selectedRecipe = RECIPES.find((recipe) => recipe.name === surpriseRecipeName)
    if (!selectedRecipe || !recipeMatchesFilters(selectedRecipe, nextFilters)) {
      setResultMode(null)
      setSurpriseRecipeName(null)
    }
  }

  const handleVegetarianFilterChange = (e) => {
    const nextFilters = { vegetarian: e.target.checked, quick: filterQuick }
    clearSurpriseIfFilteredOut(nextFilters)
    setFilterVegetarian(nextFilters.vegetarian)
  }

  const handleQuickFilterChange = (e) => {
    const nextFilters = { vegetarian: filterVegetarian, quick: e.target.checked }
    clearSurpriseIfFilteredOut(nextFilters)
    setFilterQuick(nextFilters.quick)
  }

  const suggestDishes = () => {
    setResultMode('suggestions')
    setSurpriseRecipeName(null)
  }

  const surpriseMe = () => {
    const pick = pickSurpriseRecipe(rankedRecipes)
    setResultMode('surprise')
    setSurpriseRecipeName(pick ? pick.recipe.name : null)
  }

  const pickThis = (recipeName) => {
    const entry = createHistoryEntry(recipeName)
    const next = [entry, ...history].slice(0, 50)
    saveHistory(next)
    setHistory(next)
  }

  const clearHistory = () => {
    saveHistory([])
    setHistory([])
  }

  const lastFive = history.slice(0, 5)

  return (
    <div className="app">
      <header className="app-header">
        <h1>What Can I Cook?</h1>
      </header>

      <div className="app-main">
      <div className="control-panel">
      <div className="ingredient-section">
        <div className="input-row">
          <div className="input-with-spell">
            <input
              id={INGREDIENT_INPUT_ID}
              type="text"
              value={inputValue}
              onChange={handleInputChange}
              onKeyDown={handleInputKeyDown}
              onFocus={() => setShowSpellDropdown(true)}
              onBlur={() => setTimeout(() => setShowSpellDropdown(false), 150)}
              placeholder="Enter an ingredient"
              className="ingredient-input"
              autoComplete="off"
              role="combobox"
              aria-label="Ingredient"
              aria-autocomplete="list"
              aria-expanded={spellDropdownOpen}
              aria-controls={spellDropdownOpen ? SPELL_LISTBOX_ID : undefined}
              aria-activedescendant={activeSpellOptionId}
            />
            {spellDropdownOpen && (
              <ul id={SPELL_LISTBOX_ID} className="spell-suggestions" role="listbox" aria-label="Ingredient suggestions">
                {spellSuggestions.map((ing, i) => (
                  <li
                    key={ing}
                    id={`${SPELL_LISTBOX_ID}-${i}`}
                    role="option"
                    aria-selected={i === spellHighlightIndex}
                    className={i === spellHighlightIndex ? 'spell-item highlighted' : 'spell-item'}
                    onMouseDown={(e) => {
                      e.preventDefault()
                      applySpellSuggestion(ing)
                    }}
                  >
                    {ing}
                  </li>
                ))}
              </ul>
            )}
          </div>
          <button type="button" onClick={addIngredient} className="btn btn-add">
            Add
          </button>
        </div>
        <div className="chips">
          {ingredients.map((item) => (
            <span key={item} className="chip">
              {item}
              <button type="button" onClick={() => removeIngredient(item)} className="chip-remove" aria-label={`Remove ${item}`}>
                ×
              </button>
            </span>
          ))}
        </div>
        {ingredients.length > 0 && (
          <button type="button" onClick={clearAllIngredients} className="btn btn-clear">
            Clear all
          </button>
        )}
      </div>

      <div className="filters">
        <label className="filter-label">
          <input
            type="checkbox"
            checked={filterVegetarian}
            onChange={handleVegetarianFilterChange}
          />
          Vegetarian
        </label>
        <label className="filter-label">
          <input
            type="checkbox"
            checked={filterQuick}
            onChange={handleQuickFilterChange}
          />
          Quick (≤20 min)
        </label>
      </div>

      <div className="actions">
        <button type="button" onClick={suggestDishes} className="btn btn-primary">
          Suggest dishes
        </button>
        <button type="button" onClick={surpriseMe} className="btn btn-secondary">
          Surprise me
        </button>
      </div>
      </div>

      {suggestions.length > 0 && (
        <div className="results">
          <h2>Suggestions</h2>
          <div className="recipe-grid">
          {suggestions.map(({ recipe, matchedRequired, matchedOptional, missingRequired }) => (
            <div key={recipe.name} className="recipe-card">
              <h3>{recipe.name}</h3>
              <div className="recipe-meta">
                <span>Matched required: {matchedRequired}</span>
                <span>Matched optional: {matchedOptional}</span>
                <span>Missing required: {missingRequired}</span>
                <span>Tags: {recipe.tags.join(', ')}</span>
                <span>Time: {recipe.minutes} min</span>
              </div>
              <p className="instructions">{recipe.instructions}</p>
              <button type="button" onClick={() => pickThis(recipe.name)} className="btn btn-pick">
                Pick this
              </button>
            </div>
          ))}
          </div>
        </div>
      )}

      <div className="history-section">
        <h2>History</h2>
        {lastFive.length === 0 ? (
          <p className="history-empty">No history yet. Pick a dish to record it.</p>
        ) : (
          <>
            <ul className="history-list">
              {lastFive.map((entry, i) => (
                <li key={`${entry.name}-${entry.timestamp}-${i}`}>
                  {entry.name} — {new Date(entry.timestamp).toLocaleString()}
                </li>
              ))}
            </ul>
            <button type="button" onClick={clearHistory} className="btn btn-clear">
              Clear history
            </button>
          </>
        )}
      </div>
      </div>
    </div>
  )
}

export default App
