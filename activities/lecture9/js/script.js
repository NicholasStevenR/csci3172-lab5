document.addEventListener("DOMContentLoaded", () => {
	const fields = ["#firstName", "#lastName", "#email"];
	const inputs = document.querySelectorAll(fields.join(","));

	inputs.forEach((input) => {
		input.addEventListener("focus", () => {
			input.classList.add("active");
		});

		input.addEventListener("blur", () => {
			input.classList.remove("active");
		});
	});
});
