
let recipesData = null;


document.addEventListener('DOMContentLoaded', function() {
    
    loadRecipes();
    
    
    const searchInput = document.getElementById('searchInput');
    const searchButton = document.getElementById('searchButton');
    const categoryFilter = document.getElementById('categoryFilter');
    const difficultyFilter = document.getElementById('difficultyFilter');
    
    
    if (searchButton) {
        searchButton.addEventListener('click', performSearch);
    }
    
    if (searchInput) {
        searchInput.addEventListener('keyup', function(event) {
            if (event.key === 'Enter') {
                performSearch();
            }
        });
    }
    
    if (categoryFilter) {
        categoryFilter.addEventListener('change', performSearch);
    }
    
    if (difficultyFilter) {
        difficultyFilter.addEventListener('change', performSearch);
    }
});


function loadRecipes() {
    const recipeResults = document.getElementById('recipeResults');
    
    
    if (recipeResults) {
        recipeResults.innerHTML = '<div class="loading">Loading recipes...</div>';
    }
    
    
    fetch('js/recepies.json')
        .then(response => {
            if (!response.ok) {
                throw new Error('Failed to load recipes');
            }
            return response.json();
        })
        .then(data => {
            recipesData = data;
            
            displayRecipes(recipesData.recipes);
            console.log('Recipes loaded successfully!');
        })
        .catch(error => {
            console.error('Error loading recipes:', error);
            if (recipeResults) {
                recipeResults.innerHTML = `
                    <div class="error-message">
                        <h3>⚠️ Failed to load recipes</h3>
                        <p>Please check that the JSON file exists at: data/recipes.json</p>
                        <p>Error: ${error.message}</p>
                    </div>
                `;
            }
        });
}


function performSearch() {
    if (!recipesData) {
        console.log('Recipes not loaded yet');
        return;
    }
    
    const searchInput = document.getElementById('searchInput');
    const categoryFilter = document.getElementById('categoryFilter');
    const difficultyFilter = document.getElementById('difficultyFilter');
    
    if (!searchInput) return;
    
    const searchTerm = searchInput.value.toLowerCase().trim();
    const selectedCategory = categoryFilter ? categoryFilter.value : 'all';
    const selectedDifficulty = difficultyFilter ? difficultyFilter.value : 'all';
    
    
    const filteredRecipes = recipesData.recipes.filter(recipe => {
        
        let matchesSearch = true;
        if (searchTerm) {
            matchesSearch = (
                recipe.name.toLowerCase().includes(searchTerm) ||
                recipe.description.toLowerCase().includes(searchTerm) ||
                recipe.ingredients.some(ingredient => 
                    ingredient.toLowerCase().includes(searchTerm)
                ) ||
                recipe.category.toLowerCase().includes(searchTerm)
            );
        }
        
        
        let matchesCategory = true;
        if (selectedCategory !== 'all') {
            matchesCategory = recipe.category === selectedCategory;
        }
        
        
        let matchesDifficulty = true;
        if (selectedDifficulty !== 'all') {
            matchesDifficulty = recipe.difficulty === selectedDifficulty;
        }
        
        return matchesSearch && matchesCategory && matchesDifficulty;
    });
    
    
    displayRecipes(filteredRecipes);
}


function displayRecipes(recipes) {
    const recipeResults = document.getElementById('recipeResults');
    if (!recipeResults) return;
    
    
    recipeResults.innerHTML = '';
    
    
    if (recipes.length === 0) {
        recipeResults.innerHTML = `
            <div class="no-results">
                <h3>🍽️ No recipes found</h3>
                <p>Try searching for different ingredients or remove some filters</p>
                <p class="search-tip">💡 Tip: Try "bananas", "bread", or "vegetables"</p>
            </div>
        `;
        return;
    }
    
    
    recipes.forEach(recipe => {
        const recipeCard = createRecipeCard(recipe);
        recipeResults.appendChild(recipeCard);
    });
}


function createRecipeCard(recipe) {
    const card = document.createElement('div');
    card.className = 'recipe-card';
    
    
    const difficultyColors = {
        'very easy': '#4CAF50',    
        'easy': '#8BC34A',          
        'medium': '#FF9800',         
        'hard': '#f44336'            
    };
    
    const difficultyColor = difficultyColors[recipe.difficulty] || '#9E9E9E';
    
    card.innerHTML = `
        <div class="recipe">
        <div class="recipe-header">
            <h3 class="recipe-title">${recipe.name}</h3>
            <span class="difficulty-badge" style="background-color: ${difficultyColor}">
                ${recipe.difficulty}
            </span>
        </div>
        
        <div class="recipe-category">📋 ${recipe.category}</div>
        
        <p class="recipe-description">${recipe.description}</p>
        
        <div class="recipe-ingredients">
            <h4>🥕 Ingredients:</h4>
            <ul>
                ${recipe.ingredients.map(ingredient => 
                    `<li>${ingredient}</li>`
                ).join('')}
            </ul>
        </div>
        
        <div class="recipe-instructions">
            <h4>👨‍🍳 Instructions:</h4>
            <ol>
                ${recipe.instructions.map(step => 
                    `<li>${step}</li>`
                ).join('')}
            </ol>
        </div>
        
        <div class="recipe-footer">
            <span class="prep-time">⏱️ Prep: ${recipe.prepTime}</span>
            <span class="cook-time">🍳 Cook: ${recipe.cookTime}</span>
        </div>
        </div>
    `;
    
    return card;
}


function searchByIngredients(ingredientString) {
    if (!recipesData) return [];
    
    const ingredients = ingredientString.toLowerCase()
        .split(',')
        .map(ing => ing.trim())
        .filter(ing => ing.length > 0);
    
    if (ingredients.length === 0) {
        return recipesData.recipes;
    }
    
    return recipesData.recipes.filter(recipe => {
        
        const matchingIngredients = ingredients.filter(searchIngredient => 
            recipe.ingredients.some(recipeIngredient => 
                recipeIngredient.toLowerCase().includes(searchIngredient)
            )
        );
        
        
        return matchingIngredients.length > 0;
    });
}