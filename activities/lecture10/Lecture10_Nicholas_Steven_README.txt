Git Lab: https://git.cs.dal.ca/nsteven/nicholasstevencsci3172/-/tree/main/activities/lecture10

Regular Expressions Activity (L10)

1. Regular Expressions (use in regexr.com)

First Name (letters; optional middle name; case-insensitive)
/^\s*[A-Za-z]+(?:\s+[A-Za-z]+)?\s*$/i

Last Name (letters; allow apostrophes and hyphens; case-insensitive)
/^\s*[A-Za-z]+(?:['-][A-Za-z]+)*\s*$/i

Email (traditional format; supports TLD length 2–6)
/^\s*[A-Za-z0-9]+(?:[._-][A-Za-z0-9]+)*@(?:[A-Za-z0-9]+(?:-[A-Za-z0-9]+)*\.)+[A-Za-z]{2,6}\s*$/i

Password (>=12; at least 1 digit, 1 uppercase, 1 lowercase, 1 special; no whitespace)
/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9])[^\s]{12,}$/

2. Test Case Results (from “L10-RegEx Test Case.txt”)

First Name
Maria PASS
maria PASS
maRia PASS
Maria Gabriella PASS
maria Gabriella PASS
Maria gabriella PASS

Last Name
Smith PASS
smith PASS
smith-burns PASS
Smith-Burns PASS
smith-Burns PASS
O'Brien PASS
o'Brien PASS
O'brien PASS
o'brien PASS

Email
someone@somewhere.com
 PASS
Someone-someone@somewhere.com
 PASS
someone.someone@somewhere.com
 PASS
Someone-someone@somwewhere.com
 PASS
someone@somewhere-somewhere.com
 PASS
Someone-someone@somewhere.somewhere.com
 PASS
someone.someone@somewhere.co
 PASS
Someone-someone@somwewhere.info
 PASS
someone.someone@somewhere-somewhere.co
 PASS
someone.someone@somewhere-somewhere.info
 PASS
Someone-someone@somwewhere.somewhere.co
 PASS
Someone-someone@somwewhere.somewhere.inform
 PASS

Password
aB@3bc_e-uxE PASS
aB@3bc_ex-U! PASS
aB@3bc_!5-Ux PASS
2aB#n!3ha-b4 PASS

3. Short Reflection
Using regexr.com made the process faster because it gave immediate match/no-match feedback while I adjusted the patterns, and it highlighted exactly which part of the input was (or wasn’t) being matched. The main challenges were (1) allowing optional characters without becoming too permissive (apostrophes/hyphens only between name parts), (2) handling domains with multiple labels (subdomains), and (3) enforcing password rules at the same time (length plus character-type requirements) using lookaheads while keeping the final regex readable.