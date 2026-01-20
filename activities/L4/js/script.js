const personName = "Ana";
const personAge = 30;
const isStudent = true;

let studentStatusMessage = "";
if (isStudent) {
  studentStatusMessage = `${personName} is a student.`;
} else {
  studentStatusMessage = `${personName} is not a student.`;
}

const ageInEightYears = personAge + 8;
const ageMessage = `${personName} is ${personAge} years old, in 8 years they will be ${ageInEightYears}.`;

const statusParagraph = document.createElement("p");
statusParagraph.textContent = studentStatusMessage;

const ageParagraph = document.createElement("p");
ageParagraph.textContent = ageMessage;

document.body.appendChild(statusParagraph);
document.body.appendChild(ageParagraph);
