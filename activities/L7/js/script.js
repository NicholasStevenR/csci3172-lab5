// Get the current time and hour
// HINT: you will have to first get the full date and then get the time and hour of the day
// You may explore the use of JS built-in functions
const now = new Date();
const currentHour = now.getHours();

// Create a variable to store your greeting message
let greetingMessage = "";

// Based on the hour you get, you need to set the conditions you want your script to check
// in order to render a specific message
// for now we want to say 'Good Morning' if it is earlier than 12PM
if (currentHour < 12) {
	greetingMessage = "Good Morning";
}

// otherwise we want to check if it is earlier than 3PM and let the visitor know
// 'Hey! I think we are in class!'
else if (currentHour < 15) {
	greetingMessage = "Hey! I think we are in class!";
}

// For any other time (i.e., later than 3PM, we just want to say 'Welcome'
else {
	greetingMessage = "Welcome";
}

// This is an example of an if statement, or a conditional statement
// the JS interpreter checks if a conditions is true, if it is then it executes the code
// If the condition is FALSE, then it skips the code and moves onto the next one (i.e., our else if conditional)
// If that second condition is also FALSE then it moves to our last conditional, our else statement
// IF statements always end in an ELSE statement, if you want to give options in-between we always use ELSE IF

// Then, we use the DOM, and calling the 'getElementById( )' method and its innerHTML property to add some HTML for us onto our webpage
// we basically want to show the return result in <h2 id="greeting"></h2>
const greetingElement = document.getElementById("greeting");
greetingElement.textContent = greetingMessage;

const formElement = document.querySelector("form");
formElement.addEventListener("submit", (event) => {
\tevent.preventDefault();
});

// In this section of our script, we want to access the values the user entered into our form
// and add them together
// First we declare our variables for the two values
const number1Input = document.getElementById("number1");
const number2Input = document.getElementById("number2");
const calcResult = document.getElementById("calcResult");

// Now, let's use the DOM now to access a value in our form and show it back to us in an alert( ) box
// First, we'll creatr a function to store the input values into the variables we declared
// We'll enclose that code block in a function, getNumbers( )
function getNumbers() {
	// Store the values from the form into the variables we declared above
	const firstValue = Number(number1Input.value.trim());
	const secondValue = Number(number2Input.value.trim());

	if (Number.isNaN(firstValue) || Number.isNaN(secondValue)) {
		return null;
	}

	return { firstValue, secondValue };
}

// Call the getNumbers() function to import the values the user enteres into the form into
// this function
function showCalcResult(message) {
	calcResult.textContent = message;
}

// We perform our addition on the two values
function calculate(operation) {
	const values = getNumbers();
	if (!values) {
		showCalcResult("Please enter two valid numbers.");
		return;
	}

	let result = 0;
	if (operation === "add") {
		result = values.firstValue + values.secondValue;
	} else if (operation === "subtract") {
		result = values.firstValue - values.secondValue;
	} else if (operation === "multiply") {
		result = values.firstValue * values.secondValue;
	} else if (operation === "divide") {
		if (values.secondValue === 0) {
			showCalcResult("Division by zero is not allowed.");
			return;
		}
		result = values.firstValue / values.secondValue;
	}

	// Display the result of the calculation
	showCalcResult(`Result: ${result}`);
}

const calcButtons = document.querySelectorAll(".calc-buttons button");
calcButtons.forEach((button) => {
	button.addEventListener("click", () => {
		const operation = button.getAttribute("data-op");
		calculate(operation);
	});
});

// Array utilities
const numberArrayInput = document.getElementById("numberArray");
const arrayCountResult = document.getElementById("arrayCountResult");
const arrayItemsResult = document.getElementById("arrayItemsResult");
const analyzeButton = document.getElementById("analyzeArray");

function parseNumberArray(rawValue) {
	const tokens = rawValue.split(/[\s,]+/).filter(Boolean);
	if (tokens.length === 0) {
		return { error: "Please enter at least one number." };
	}

	const numbers = tokens.map((token) => Number(token));
	if (numbers.some((num) => Number.isNaN(num))) {
		return { error: "Please enter only numbers separated by commas or spaces." };
	}

	if (numbers.some((num) => !Number.isInteger(num))) {
		return { error: "Please enter whole numbers so we can determine even or odd values." };
	}

	return { numbers };
}

function evenOddArray(numbers) {
	return numbers.length % 2 === 0 ? "even" : "odd";
}

function evenOddArrayItems(numbers) {
	return numbers.map((num) => (num % 2 === 0 ? "even" : "odd")).join(", ");
}

function showArrayResults(message, itemsMessage) {
	arrayCountResult.textContent = message;
	arrayItemsResult.textContent = itemsMessage;
}

function analyzeArray() {
	const parsed = parseNumberArray(numberArrayInput.value.trim());
	if (parsed.error) {
		showArrayResults(parsed.error, "");
		return;
	}

	const countResult = evenOddArray(parsed.numbers);
	const itemResult = evenOddArrayItems(parsed.numbers);

	showArrayResults(`Array length is ${countResult}.`, `Items are: ${itemResult}.`);
}

analyzeButton.addEventListener("click", analyzeArray);

numberArrayInput.addEventListener("keydown", (event) => {
	if (event.key === "Enter") {
		event.preventDefault();
		analyzeArray();
	}
});
