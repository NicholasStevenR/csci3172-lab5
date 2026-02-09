CSCI 3172 Lab 2 README

Name: Nicholas Steven
CSID: nsteven
Date: February 4, 2026

Lab Timberlea URL:
- https://web.cs.dal.ca/~nsteven/csci3172/labs/lab2/

GitLab Repo URL:
- https://git.cs.dal.ca/nsteven/nicholasstevencsci3172/-/tree/main/labs/lab2

Overview
- This lab builds a JavaScript ES6 grade book using arrays and control structures.
- The main grade book is displayed in index.html. Clicking on the first three student names opens a detail page showing assessment grades and weighted averages for each course.
- Missing grades are handled by ignoring them in average calculations and displaying \"--\" in the tables.

Files
- index.html
- student.html
- css/style.css
- js/script.js
- js/student.js

Data/Grade Scale Notes
- The numeric to letter-grade mapping in js/script.js matches the Dalhousie grade scale:
  https://www.dal.ca/campus_life/academic-support/grades-and-student-records/grade-scale-and-definitions.html

External Sources / Assets
- No external code, libraries, or images were used.

Questions
(a) What is the scope of a const variable?
- const is block-scoped, meaning it only exists inside the block (between { } ) where it is declared.
- Example: if you declare const x inside an if block, you cannot access x outside that block. const also prevents reassignment, but the contents of arrays can still be modified (e.g., pushing a value).

(b) When were the let and const keywords added to JavaScript?
- let and const were added in 2015 as part of ECMAScript 2015 (ES6).

(c) If you were to change let for var in your script(s), would your script still work? Why or why not?
- It would mostly still run, but var is function-scoped and hoisted, so block-scoped assumptions would no longer hold.
- Using var could lead to accidental variable reuse inside loops or blocks and make the code easier to break as the script grows.
