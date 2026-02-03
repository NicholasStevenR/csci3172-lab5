// Fantastic Beasts Sanctuary
// Features: add creatures, remove creatures, search, images, and notes.
(() => {
	const form = document.getElementById("addCreatureForm");
	if (!form) {
		return;
	}

	const nameInput = document.getElementById("creatureName");
	const typeInput = document.getElementById("creatureType");
	const habitatInput = document.getElementById("creatureHabitat");
	const imageInput = document.getElementById("creatureImage");
	const notesInput = document.getElementById("creatureNotes");
	const searchInput = document.getElementById("searchInput");
	const sanctuary = document.getElementById("creatureSanctuary");
	const resultsCount = document.getElementById("resultsCount");

	const state = {
		creatures: [],
		nextId: 1,
		searchTerm: ""
	};

	const normalize = (value) => value.trim().toLowerCase();

	const buildCreatureFromForm = () => ({
		id: state.nextId++,
		name: nameInput.value.trim(),
		type: typeInput.value.trim(),
		habitat: habitatInput.value.trim(),
		imageUrl: imageInput.value.trim(),
		notes: notesInput.value.trim()
	});

	const addCreature = (creature) => {
		state.creatures.push(creature);
		renderCreatures();
	};

	const removeCreature = (id) => {
		state.creatures = state.creatures.filter((creature) => creature.id !== id);
		renderCreatures();
	};

	const getFilteredCreatures = () => {
		if (!state.searchTerm) {
			return state.creatures;
		}
		return state.creatures.filter((creature) => {
			const nameMatch = normalize(creature.name).includes(state.searchTerm);
			const typeMatch = normalize(creature.type).includes(state.searchTerm);
			return nameMatch || typeMatch;
		});
	};

	const renderEmptyState = (message) => {
		const emptyState = document.createElement("div");
		emptyState.className = "col-12";
		const card = document.createElement("div");
		card.className = "empty-state text-center";
		card.textContent = message;
		emptyState.appendChild(card);
		sanctuary.appendChild(emptyState);
	};

	const renderResultsCount = (total, shown) => {
		if (!resultsCount) {
			return;
		}
		if (total === 0) {
			resultsCount.textContent = "No creatures added yet.";
			return;
		}
		if (shown === total) {
			resultsCount.textContent = `Showing all ${total} creature${total === 1 ? "" : "s"}.`;
			return;
		}
		resultsCount.textContent = `Showing ${shown} of ${total} creature${total === 1 ? "" : "s"}.`;
	};

	const createCreatureCard = (creature) => {
		const col = document.createElement("div");
		col.className = "col-md-6 mb-4";

		const card = document.createElement("div");
		card.className = "card h-100 shadow-sm";

		if (creature.imageUrl) {
			const img = document.createElement("img");
			img.className = "card-img-top";
			img.src = creature.imageUrl;
			img.alt = creature.name;
			img.loading = "lazy";
			card.appendChild(img);
		}

		const body = document.createElement("div");
		body.className = "card-body";

		const title = document.createElement("h5");
		title.className = "card-title";
		title.textContent = creature.name;
		body.appendChild(title);

		const type = document.createElement("p");
		type.className = "card-text";
		type.textContent = `Type: ${creature.type}`;
		body.appendChild(type);

		const habitat = document.createElement("p");
		habitat.className = "card-text";
		habitat.textContent = `Habitat: ${creature.habitat}`;
		body.appendChild(habitat);

		const notes = document.createElement("p");
		notes.className = "card-text";
		notes.textContent = creature.notes ? `Notes: ${creature.notes}` : "Notes: —";
		body.appendChild(notes);

		const footer = document.createElement("div");
		footer.className = "card-footer bg-transparent border-0 pt-0";

		const removeButton = document.createElement("button");
		removeButton.type = "button";
		removeButton.className = "btn btn-outline-danger btn-sm remove-creature";
		removeButton.dataset.id = String(creature.id);
		removeButton.textContent = "Remove";
		footer.appendChild(removeButton);

		card.appendChild(body);
		card.appendChild(footer);
		col.appendChild(card);
		return col;
	};

	const renderCreatures = () => {
		const filteredCreatures = getFilteredCreatures();
		sanctuary.innerHTML = "";
		renderResultsCount(state.creatures.length, filteredCreatures.length);

		if (state.creatures.length === 0) {
			renderEmptyState("Add your first creature to the sanctuary.");
			return;
		}

		if (filteredCreatures.length === 0) {
			renderEmptyState("No creatures match that search. Try another name or type.");
			return;
		}

		filteredCreatures.forEach((creature) => {
			sanctuary.appendChild(createCreatureCard(creature));
		});
	};

	form.addEventListener("submit", (event) => {
		event.preventDefault();
		const creature = buildCreatureFromForm();
		addCreature(creature);
		form.reset();
		nameInput.focus();
	});

	if (searchInput) {
		searchInput.addEventListener("input", (event) => {
			state.searchTerm = normalize(event.target.value);
			renderCreatures();
		});
	}

	sanctuary.addEventListener("click", (event) => {
		const button = event.target.closest(".remove-creature");
		if (!button) {
			return;
		}
		const id = Number(button.dataset.id);
		if (!Number.isNaN(id)) {
			removeCreature(id);
		}
	});

	renderCreatures();
})();
