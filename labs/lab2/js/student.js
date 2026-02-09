const studentNames = ["Alice", "Pedro", "Jeff"];
const courseNames = ["Course 1", "Course 2", "Course 3", "Course 4"];

const assessmentWeights = [0.3, 0.2, 0.5];

const assessmentData = [
  [
    [
      [90, 88, 92],
      [78, null],
      [84, 91],
    ],
    [
      [85, null, 88],
      [72, 79],
      [80, 86],
    ],
    [
      [95, 93, 97],
      [88, 90],
      [92, 94],
    ],
    [
      [87, 90, null],
      [75, 81],
      [89, 90],
    ],
  ],
  [
    [
      [70, 75, 80],
      [60, null],
      [78, 82],
    ],
    [
      [88, 84, 86],
      [79, 81],
      [90, null],
    ],
    [
      [85, 83, null],
      [77, 80],
      [88, 86],
    ],
    [
      [76, 78, 74],
      [68, 72],
      [80, 83],
    ],
  ],
  [
    [
      [65, 70, 72],
      [60, 62],
      [71, 74],
    ],
    [
      [78, 80, 76],
      [70, 68],
      [82, 85],
    ],
    [
      [69, null, 73],
      [65, 67],
      [72, 75],
    ],
    [
      [80, 78, 82],
      [74, null],
      [79, 81],
    ],
  ],
];

const parseStudentIndex = () => {
  const params = new URLSearchParams(window.location.search);
  const index = Number.parseInt(params.get("student"), 10);
  if (Number.isNaN(index) || index < 0 || index >= studentNames.length) {
    return 0;
  }
  return index;
};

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

const weightedAverage = (average, weight) => {
  if (average === null) {
    return null;
  }
  return Math.round(average * weight);
};

const formatGrade = (grade) => {
  if (typeof grade === "number") {
    return grade.toString();
  }
  return "--";
};

const buildRow = (label, grades, weight) => {
  const row = document.createElement("tr");
  const nameCell = document.createElement("td");
  nameCell.textContent = label;
  row.appendChild(nameCell);

  const maxGrades = 3;
  for (let i = 0; i < maxGrades; i += 1) {
    const cell = document.createElement("td");
    cell.textContent = formatGrade(grades[i]);
    row.appendChild(cell);
  }

  const avg = averageOf(grades);
  const avgCell = document.createElement("td");
  avgCell.textContent = avg === null ? "N/A" : avg.toString();
  row.appendChild(avgCell);

  const weightCell = document.createElement("td");
  weightCell.textContent = `${Math.round(weight * 100)}%`;
  row.appendChild(weightCell);

  const weightedCell = document.createElement("td");
  const weightedValue = weightedAverage(avg, weight);
  weightedCell.textContent = weightedValue === null ? "N/A" : weightedValue.toString();
  row.appendChild(weightedCell);

  return row;
};

const buildCourseCard = (courseIndex, courseData) => {
  const card = document.createElement("article");
  card.className = "course-card";

  const title = document.createElement("h3");
  title.textContent = courseNames[courseIndex];
  card.appendChild(title);

  const table = document.createElement("table");

  const head = document.createElement("thead");
  const headRow = document.createElement("tr");
  [
    "Type",
    "Grade 1",
    "Grade 2",
    "Grade 3",
    "Average",
    "Weight",
    "Weighted Avg",
  ].forEach((label) => {
    const th = document.createElement("th");
    th.scope = "col";
    th.textContent = label;
    headRow.appendChild(th);
  });
  head.appendChild(headRow);
  table.appendChild(head);

  const body = document.createElement("tbody");
  body.appendChild(buildRow("Assignments", courseData[0], assessmentWeights[0]));
  body.appendChild(buildRow("Quizzes", courseData[1], assessmentWeights[1]));
  body.appendChild(buildRow("Exams", courseData[2], assessmentWeights[2]));
  table.appendChild(body);

  card.appendChild(table);

  return card;
};

const renderStudent = () => {
  const studentIndex = parseStudentIndex();
  const studentName = studentNames[studentIndex];

  const title = document.getElementById("student-title");
  title.textContent = `${studentName}'s Grades`;

  const container = document.getElementById("student-sections");
  container.innerHTML = "";

  const studentCourses = assessmentData[studentIndex];
  for (let i = 0; i < studentCourses.length; i += 1) {
    const card = buildCourseCard(i, studentCourses[i]);
    container.appendChild(card);
  }

  console.group(`Lab 2 Student Detail: ${studentName}`);
  console.log("Assessment data:");
  console.table(studentCourses);
  console.groupEnd();
};

renderStudent();
