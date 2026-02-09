const studentNames = [
  "Alice",
  "Pedro",
  "Jeff",
  "Laura",
  "Mei",
  "Omar",
  "Sofia",
  "Liam",
];

const courseNames = ["Course 1", "Course 2", "Course 3", "Course 4"];

const courseGrades = [
  [89, 79, 94, 90],
  [77, 81, 89, 82],
  [73, 71, 85, 76],
  [80, 91, 63, 78],
  [92, null, 88, 95],
  [65, 72, null, 70],
  [84, 88, 90, 86],
  [78, 74, 80, null],
];

const letterScale = [
  [90, "A+"],
  [85, "A"],
  [80, "A-"],
  [77, "B+"],
  [73, "B"],
  [70, "B-"],
  [65, "C+"],
  [60, "C"],
  [55, "C-"],
  [50, "D"],
  [0, "F"],
];

const detailLinkCount = 3;

const averageOf = (grades) => {
  let sum = 0;
  let count = 0;
  for (let i = 0; i < grades.length; i += 1) {
    const grade = grades[i];
    if (typeof grade === "number") {
      sum += grade;
      count += 1;
    }
  }
  if (count === 0) {
    return null;
  }
  return Math.round(sum / count);
};

const letterFor = (average) => {
  if (average === null) {
    return "N/A";
  }
  for (let i = 0; i < letterScale.length; i += 1) {
    if (average >= letterScale[i][0]) {
      return letterScale[i][1];
    }
  }
  return "F";
};

const formatGrade = (grade) => {
  if (typeof grade === "number") {
    return grade.toString();
  }
  return "--";
};

const buildTable = () => {
  const tableBody = document.getElementById("gradebook-body");

  for (let i = 0; i < studentNames.length; i += 1) {
    const row = document.createElement("tr");

    const nameCell = document.createElement("td");
    if (i < detailLinkCount) {
      const link = document.createElement("a");
      link.href = `student.html?student=${i}`;
      link.textContent = studentNames[i];
      nameCell.appendChild(link);
    } else {
      nameCell.textContent = studentNames[i];
    }
    row.appendChild(nameCell);

    for (let j = 0; j < courseNames.length; j += 1) {
      const gradeCell = document.createElement("td");
      gradeCell.textContent = formatGrade(courseGrades[i][j]);
      row.appendChild(gradeCell);
    }

    const average = averageOf(courseGrades[i]);
    const averageCell = document.createElement("td");
    averageCell.textContent = average === null ? "N/A" : average.toString();
    row.appendChild(averageCell);

    const letterCell = document.createElement("td");
    letterCell.textContent = letterFor(average);
    row.appendChild(letterCell);

    tableBody.appendChild(row);
  }
};

const logToConsole = () => {
  console.group("Lab 2 Grade Book Data");
  console.log("Students:");
  console.table(studentNames);
  console.log("Course names:");
  console.table(courseNames);
  console.log("Course grades:");
  console.table(courseGrades);
  const averages = [];
  const letters = [];
  for (let i = 0; i < studentNames.length; i += 1) {
    const average = averageOf(courseGrades[i]);
    averages.push(average);
    letters.push(letterFor(average));
  }
  console.log("Average numeric grades:");
  console.table(averages);
  console.log("Average letter grades:");
  console.table(letters);
  console.groupEnd();
};

buildTable();
logToConsole();
