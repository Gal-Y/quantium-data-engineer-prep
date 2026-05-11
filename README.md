# Data Engineering Interview Prep Lab

Open the app:

- Direct file: `/Users/cassiema/Documents/New project 5/index.html`
- Optional local server: run `python3 -m http.server 8080` and open `http://localhost:8080/`

## How to use this tonight

Do not passively read. Use this loop for each topic:

1. Read the mental model.
2. Study the source tables or scenario context.
3. Walk through the worked example out loud.
4. Compare the visual model with the checklist or expected result.
5. Complete the typed practice questions for that topic.
6. If the answer is not accepted, try again from the prompt before opening the review or sample answer.

## Curriculum

The app now covers four interview pillars:

1. `SQL Querying`: joins, aggregation, filtering, NULLs, duplicates, and query order.
2. `Engineering Fundamentals`: data engineer responsibilities, batch vs streaming, ETL vs ELT, modelling, and storage.
3. `Pipeline Reliability`: pipeline architecture, orchestration, data quality, monitoring, and backfills.
4. `Python and Communication`: Python transformations, testing, project storytelling, and tradeoff answers.

## Priority order

Spend the most time on:

1. `JOIN` and `LEFT JOIN`
2. `GROUP BY` with `COUNT`, `SUM`, and `AVG`
3. `WHERE` versus `HAVING`
4. Pipeline architecture and data quality
5. Project storytelling and tradeoff answers

## Interview habit

When given a SQL prompt, talk through this order:

1. What is the output grain?
2. What is the base table?
3. What joins are needed?
4. What row filters belong in `WHERE`?
5. What aggregations and `GROUP BY` are needed?
6. Do any aggregate filters belong in `HAVING`?
7. What final sorting or limiting is needed?

That structure matters more than memorizing every SQL keyword. The in-app checker is rules-based rather than a full SQL database engine, so use it to practise clause structure, scenario reasoning, and interview communication.
