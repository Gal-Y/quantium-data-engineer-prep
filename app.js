const customers = [
  { customer_id: 1, name: "Ava", city: "Sydney", segment: "Student", signup_date: "2025-02-14" },
  { customer_id: 2, name: "Ben", city: "Melbourne", segment: "Graduate", signup_date: "2025-03-21" },
  { customer_id: 3, name: "Chloe", city: "Brisbane", segment: "Student", signup_date: "2025-04-08" },
  { customer_id: 4, name: "Dion", city: "Perth", segment: "Career switcher", signup_date: "2025-05-30" },
];

const orders = [
  { order_id: 101, customer_id: 1, amount: 42, status: "paid", order_date: "2026-01-04", channel: "app" },
  { order_id: 102, customer_id: 1, amount: 18, status: "paid", order_date: "2026-01-07", channel: "web" },
  { order_id: 103, customer_id: 2, amount: 75, status: "refunded", order_date: "2026-01-09", channel: "store" },
  { order_id: 104, customer_id: 5, amount: 60, status: "paid", order_date: "2026-01-11", channel: "app" },
];

const schemas = {
  customers: [
    ["customer_id", "Primary key", "Unique customer identifier"],
    ["name", "Attribute", "Customer display name"],
    ["city", "Attribute", "Customer location"],
    ["segment", "Attribute", "Customer category"],
    ["signup_date", "Attribute", "Date the customer signed up"],
  ],
  orders: [
    ["order_id", "Primary key", "Unique order identifier"],
    ["customer_id", "Foreign key", "Connects an order to a customer"],
    ["amount", "Measure", "Numeric value used in sums and averages"],
    ["status", "Attribute", "Paid or refunded"],
    ["order_date", "Attribute", "Date the order happened"],
    ["channel", "Attribute", "Where the order came from"],
  ],
};

const topics = [
  {
    title: "SELECT",
    kind: "Core clause",
    focus: "Columns",
    summary: "Choose which columns or expressions appear in the final result.",
    plain:
      "Use SELECT when you know what you want the output to show. It changes the shape of the result by choosing columns, but it does not remove rows by itself.",
    concepts: [
      ["Projection", "SELECT is about output columns: name, city, calculated values, aliases."],
      ["Keep it explicit", "In interviews, prefer specific columns over SELECT * unless the prompt asks for every field."],
      ["Aliases", "Use AS to make calculated columns readable, such as amount * 1.1 AS amount_with_gst."],
    ],
    table: "customers",
    activeColumns: ["name", "city"],
    query: `SELECT
  name,
  city
FROM customers;`,
    caption: "Return each customer's name and city.",
    result: [
      { name: "Ava", city: "Sydney" },
      { name: "Ben", city: "Melbourne" },
      { name: "Chloe", city: "Brisbane" },
      { name: "Dion", city: "Perth" },
    ],
    steps: [
      ["FROM customers", "Start with all rows and all columns in customers."],
      ["SELECT name, city", "Keep only those two columns in the output."],
      ["Result", "The row count stays 4 because SELECT did not filter rows."],
    ],
    visual: "columns",
  },
  {
    title: "WHERE",
    kind: "Core clause",
    focus: "Rows",
    summary: "Filter raw rows before grouping or aggregation happens.",
    plain:
      "Use WHERE to decide which individual rows are allowed into the rest of the query. If a row fails the condition, it is gone before GROUP BY, HAVING, or SELECT output is produced.",
    concepts: [
      ["Row-level filter", "WHERE checks one row at a time."],
      ["Boolean logic", "Use AND, OR, IN, BETWEEN, LIKE, IS NULL, and parentheses carefully."],
      ["Before aggregation", "WHERE cannot filter on SUM(amount) because SUM does not exist yet."],
    ],
    table: "orders",
    activeColumns: ["status", "amount", "order_id", "customer_id"],
    keptOrderIds: [101, 104],
    query: `SELECT
  order_id,
  customer_id,
  amount
FROM orders
WHERE status = 'paid'
  AND amount > 30;`,
    caption: "Keep only paid orders above $30.",
    result: [
      { order_id: 101, customer_id: 1, amount: 42 },
      { order_id: 104, customer_id: 5, amount: 60 },
    ],
    steps: [
      ["FROM orders", "Start with all four order rows."],
      ["status = 'paid'", "Remove refunded order 103."],
      ["amount > 30", "Remove order 102 because 18 is not above 30."],
      ["SELECT", "Return the requested columns for the remaining rows."],
    ],
    visual: "filter",
  },
  {
    title: "ORDER BY",
    kind: "Core clause",
    focus: "Sort",
    summary: "Sort the final result set into a predictable order.",
    plain:
      "Use ORDER BY when the question says latest, earliest, top, highest, lowest, first, or sorted. Without ORDER BY, SQL does not guarantee row order.",
    concepts: [
      ["DESC", "Descending order means biggest or latest first."],
      ["ASC", "Ascending order means smallest or earliest first. It is usually the default."],
      ["Final step", "ORDER BY sorts the output after filtering and grouping."],
    ],
    table: "orders",
    activeColumns: ["order_id", "amount"],
    query: `SELECT
  order_id,
  amount
FROM orders
ORDER BY amount DESC;`,
    caption: "Show the largest orders first.",
    result: [
      { order_id: 103, amount: 75 },
      { order_id: 104, amount: 60 },
      { order_id: 101, amount: 42 },
      { order_id: 102, amount: 18 },
    ],
    steps: [
      ["FROM orders", "Start with all order rows."],
      ["SELECT", "Keep order_id and amount."],
      ["ORDER BY amount DESC", "Sort the final output from highest amount to lowest."],
    ],
    visual: "sort",
  },
  {
    title: "GROUP BY",
    kind: "Aggregation",
    focus: "Grain",
    summary: "Collapse many rows into one row per group.",
    plain:
      "Use GROUP BY when the output should be at a different grain from the input. For example, orders are one row per order, but GROUP BY customer_id creates one row per customer.",
    concepts: [
      ["Grain", "The grouped columns define what one output row represents."],
      ["Aggregates", "COUNT, SUM, AVG, MIN, and MAX are calculated inside each group."],
      ["Column rule", "Selected non-aggregate columns normally need to be in GROUP BY."],
    ],
    table: "orders",
    activeColumns: ["customer_id", "amount"],
    query: `SELECT
  customer_id,
  SUM(amount) AS total_spend
FROM orders
GROUP BY customer_id;`,
    caption: "Calculate total spend per customer_id.",
    result: [
      { customer_id: 1, total_spend: 60 },
      { customer_id: 2, total_spend: 75 },
      { customer_id: 5, total_spend: 60 },
    ],
    steps: [
      ["FROM orders", "Start with order-level rows."],
      ["GROUP BY customer_id", "Create a bucket for each customer_id."],
      ["SUM(amount)", "Add the order amounts inside each bucket."],
      ["Result", "Output is now one row per customer_id."],
    ],
    visual: "group",
  },
  {
    title: "HAVING",
    kind: "Aggregation",
    focus: "Groups",
    summary: "Filter grouped rows after aggregation.",
    plain:
      "Use HAVING when the condition depends on an aggregate result. WHERE filters raw rows; HAVING filters groups after COUNT, SUM, or AVG has been calculated.",
    concepts: [
      ["After GROUP BY", "HAVING only makes sense once groups exist."],
      ["Aggregate filters", "Examples: HAVING COUNT(*) >= 2 or HAVING SUM(amount) > 100."],
      ["Common trap", "Do not put SUM(amount) > 100 in WHERE."],
    ],
    table: "orders",
    activeColumns: ["customer_id", "amount"],
    query: `SELECT
  customer_id,
  COUNT(*) AS order_count
FROM orders
GROUP BY customer_id
HAVING COUNT(*) >= 2;`,
    caption: "Find customers with at least two orders.",
    result: [{ customer_id: 1, order_count: 2 }],
    steps: [
      ["FROM orders", "Start with all order rows."],
      ["GROUP BY customer_id", "Make one group per customer_id."],
      ["COUNT(*)", "Count rows in each group."],
      ["HAVING COUNT(*) >= 2", "Keep only customer_id 1 because it has two orders."],
    ],
    visual: "having",
  },
  {
    title: "JOIN",
    kind: "Relationships",
    focus: "Keys",
    summary: "Combine rows from two tables using a matching condition.",
    plain:
      "Use an INNER JOIN when you only want rows that have a match in both tables. The join key is the important part: here, customers.customer_id matches orders.customer_id.",
    concepts: [
      ["Join key", "Use stable IDs like customer_id rather than names."],
      ["INNER JOIN", "Keeps only matching rows from both sides."],
      ["Row multiplication", "If one customer has two orders, that customer appears twice in the joined output."],
    ],
    table: "customers",
    activeColumns: ["customer_id", "name"],
    query: `SELECT
  c.name,
  o.order_id,
  o.amount
FROM customers c
JOIN orders o
  ON c.customer_id = o.customer_id;`,
    caption: "Attach customer names to matching orders.",
    result: [
      { name: "Ava", order_id: 101, amount: 42 },
      { name: "Ava", order_id: 102, amount: 18 },
      { name: "Ben", order_id: 103, amount: 75 },
    ],
    steps: [
      ["FROM customers c", "Use customers as the left input."],
      ["JOIN orders o", "Bring in orders as the right input."],
      ["ON customer_id", "Match rows where the customer_id values are equal."],
      ["Result", "Chloe, Dion, and order 104 disappear because they do not match both sides."],
    ],
    visual: "join",
    hasJoinLab: true,
  },
  {
    title: "LEFT JOIN",
    kind: "Relationships",
    focus: "Missing data",
    summary: "Keep every row from the left table and attach matches from the right table.",
    plain:
      "Use LEFT JOIN when the left table is your population of interest. Matching right-side rows attach normally. If no match exists, the right-side columns become NULL.",
    concepts: [
      ["Base population", "The left table decides which rows must remain."],
      ["NULLs", "Missing right-side matches show as NULL."],
      ["Anti-join pattern", "LEFT JOIN then WHERE right_table.id IS NULL finds missing matches."],
    ],
    table: "customers",
    activeColumns: ["customer_id", "name"],
    query: `SELECT
  c.name,
  o.order_id,
  o.amount
FROM customers c
LEFT JOIN orders o
  ON c.customer_id = o.customer_id;`,
    caption: "Keep all customers, even customers with no orders.",
    result: [
      { name: "Ava", order_id: 101, amount: 42 },
      { name: "Ava", order_id: 102, amount: 18 },
      { name: "Ben", order_id: 103, amount: 75 },
      { name: "Chloe", order_id: null, amount: null },
      { name: "Dion", order_id: null, amount: null },
    ],
    steps: [
      ["FROM customers c", "Customers is the base population."],
      ["LEFT JOIN orders o", "Try to attach matching order rows."],
      ["ON customer_id", "Match rows where customer_id is equal."],
      ["Result", "Every customer remains. Chloe and Dion get NULL order values."],
    ],
    visual: "leftJoin",
    hasJoinLab: true,
  },
  {
    title: "Aggregations",
    kind: "Aggregation",
    focus: "Metrics",
    summary: "Summarise rows with COUNT, SUM, AVG, MIN, and MAX.",
    plain:
      "Use aggregate functions when you need a metric instead of raw rows. They can summarise the whole table or summarise each group when paired with GROUP BY.",
    concepts: [
      ["COUNT(*)", "Counts rows."],
      ["COUNT(column)", "Counts non-NULL values in that column."],
      ["SUM and AVG", "Summarise numeric columns and usually ignore NULLs."],
    ],
    table: "orders",
    activeColumns: ["status", "amount"],
    keptOrderIds: [101, 102, 104],
    query: `SELECT
  COUNT(*) AS paid_orders,
  SUM(amount) AS paid_revenue,
  AVG(amount) AS avg_paid_order
FROM orders
WHERE status = 'paid';`,
    caption: "Summarise paid order activity.",
    result: [{ paid_orders: 3, paid_revenue: 120, avg_paid_order: 40 }],
    steps: [
      ["FROM orders", "Start with all orders."],
      ["WHERE status = 'paid'", "Use only paid rows."],
      ["COUNT, SUM, AVG", "Compress those rows into one summary row."],
    ],
    visual: "metrics",
  },
  {
    title: "DISTINCT",
    kind: "Data quality",
    focus: "Duplicates",
    summary: "Remove duplicate result rows.",
    plain:
      "Use DISTINCT when the output should contain unique combinations of the selected columns. It is useful, but do not use it blindly to hide a bad join.",
    concepts: [
      ["Whole row", "DISTINCT applies to the full selected row, not just the first column."],
      ["Unique count", "COUNT(DISTINCT customer_id) counts unique customers."],
      ["Debug first", "If duplicates surprise you, understand why before adding DISTINCT."],
    ],
    table: "orders",
    activeColumns: ["customer_id"],
    query: `SELECT DISTINCT
  customer_id
FROM orders;`,
    caption: "Find unique customer IDs that have placed orders.",
    result: [{ customer_id: 1 }, { customer_id: 2 }, { customer_id: 5 }],
    steps: [
      ["FROM orders", "Read customer_id from every order row."],
      ["SELECT DISTINCT", "Collapse duplicate result rows."],
      ["Result", "customer_id 1 appears once even though it appears on two orders."],
    ],
    visual: "distinct",
  },
  {
    title: "COALESCE",
    kind: "Data quality",
    focus: "NULLs",
    summary: "Return the first non-NULL value from a list.",
    plain:
      "Use COALESCE to display or calculate with a fallback when values can be NULL. It is common after LEFT JOIN because unmatched right-side values become NULL.",
    concepts: [
      ["First non-NULL wins", "COALESCE(amount, 0) returns amount if present, otherwise 0."],
      ["Display default", "Useful for showing missing numeric values as zero."],
      ["Meaning matters", "Only replace NULL with 0 when that matches the business meaning."],
    ],
    table: "customers",
    activeColumns: ["customer_id", "name"],
    query: `SELECT
  c.name,
  COALESCE(o.amount, 0) AS order_amount
FROM customers c
LEFT JOIN orders o
  ON c.customer_id = o.customer_id;`,
    caption: "Show zero for customers with no order amount.",
    result: [
      { name: "Ava", order_amount: 42 },
      { name: "Ava", order_amount: 18 },
      { name: "Ben", order_amount: 75 },
      { name: "Chloe", order_amount: 0 },
      { name: "Dion", order_amount: 0 },
    ],
    steps: [
      ["LEFT JOIN", "Keep all customers."],
      ["Missing matches", "Chloe and Dion have NULL order amount."],
      ["COALESCE(o.amount, 0)", "Return 0 instead of NULL for display."],
    ],
    visual: "coalesce",
  },
  {
    title: "Query order",
    kind: "Interview pattern",
    focus: "Flow",
    summary: "Think through SQL in the order the data is logically processed.",
    plain:
      "A good interview habit is to build the query in stages: base table, joins, row filters, grouping, group filters, selected output, then sorting.",
    concepts: [
      ["Start with grain", "Know what one output row should represent."],
      ["Rows before groups", "WHERE filters rows. HAVING filters groups."],
      ["Explain as you build", "A clear thought process matters as much as the final SQL."],
    ],
    table: "orders",
    activeColumns: ["customer_id", "status", "amount"],
    query: `SELECT
  c.city,
  COUNT(*) AS paid_orders,
  SUM(o.amount) AS revenue
FROM customers c
JOIN orders o
  ON c.customer_id = o.customer_id
WHERE o.status = 'paid'
GROUP BY c.city
HAVING SUM(o.amount) >= 40
ORDER BY revenue DESC;`,
    caption: "Join, filter, group, filter groups, then sort.",
    result: [{ city: "Sydney", paid_orders: 2, revenue: 60 }],
    steps: [
      ["FROM and JOIN", "Build the row set."],
      ["WHERE", "Keep paid orders only."],
      ["GROUP BY", "Create one group per city."],
      ["HAVING", "Keep cities with enough revenue."],
      ["SELECT and ORDER BY", "Choose final columns and sort them."],
    ],
    visual: "queryOrder",
  },
];

const SQL_MODULE = "SQL Querying";
topics.forEach((topic) => {
  topic.module = SQL_MODULE;
  topic.practiceMode = "sql";
});

topics.push(
  {
    title: "Data engineer role",
    module: "Engineering Fundamentals",
    practiceMode: "text",
    kind: "Responsibility",
    focus: "End-to-end",
    summary: "Understand what a data engineer owns beyond writing SQL.",
    plain:
      "A data engineer turns raw operational data into reliable, documented, usable datasets. The work spans ingestion, modelling, transformation, quality, orchestration, monitoring, cost, security, and stakeholder communication.",
    concepts: [
      ["Reliable data products", "The output is not just a table. It is a maintained data product people can trust."],
      ["Systems thinking", "You reason about dependencies, failure modes, freshness, lineage, and consumers."],
      ["Business context", "Good engineers connect technical decisions to decision-making, analytics, and risk."],
    ],
    contextTitle: "Interview frame",
    contextNote: "Use this section to show you understand the full scope of a graduate data engineering role.",
    contextCards: [
      ["Inputs", "Raw events, app tables, files, APIs, third-party feeds"],
      ["Processing", "Batch jobs, transforms, validation, orchestration"],
      ["Outputs", "Curated tables, metrics, dashboards, ML features"],
      ["Ownership", "Freshness, correctness, documentation, support"],
    ],
    artifact: `Raw sources
  -> ingestion layer
  -> validated staging tables
  -> transformed marts
  -> trusted analytics outputs

A data engineer makes this path repeatable, observable, and safe to change.`,
    caption: "Explain the role as an owned system, not a single task.",
    result: [
      { area: "Ingestion", responsibility: "Bring data in reliably" },
      { area: "Transformation", responsibility: "Shape data for analytics" },
      { area: "Quality", responsibility: "Catch missing, duplicate, late, or invalid data" },
      { area: "Operations", responsibility: "Monitor, backfill, and recover jobs" },
    ],
    steps: [
      ["Start with users", "Who consumes the data and what decision depends on it?"],
      ["Trace the path", "Describe where data comes from, how it moves, and where it lands."],
      ["Add reliability", "Mention testing, monitoring, alerting, and recovery."],
    ],
    flow: ["Sources", "Ingest", "Validate", "Transform", "Serve", "Monitor"],
  },
  {
    title: "Batch vs streaming",
    module: "Engineering Fundamentals",
    practiceMode: "text",
    kind: "Architecture",
    focus: "Latency",
    summary: "Choose processing patterns based on freshness needs, complexity, and cost.",
    plain:
      "Batch processing handles data in scheduled chunks. Streaming handles events continuously. The interview skill is explaining when the added complexity of streaming is worth it.",
    concepts: [
      ["Batch", "Simpler, cheaper, easier to replay, usually enough for daily reporting."],
      ["Streaming", "Lower latency, more operational complexity, useful for alerts and near-real-time products."],
      ["Hybrid", "Many real systems stream into raw storage but still build curated datasets in batch."],
    ],
    contextTitle: "Decision factors",
    contextNote: "Freshness requirements should drive the design, not technology preference.",
    contextCards: [
      ["Daily dashboard", "Batch is usually enough"],
      ["Fraud alert", "Streaming or micro-batch is likely needed"],
      ["Backfill", "Batch replay is easier to reason about"],
      ["Cost", "Streaming often adds operational overhead"],
    ],
    artifact: `If the business can wait until tomorrow:
  choose batch first.

If the business action loses value after minutes or seconds:
  consider streaming or micro-batch.

Always ask:
  required freshness, allowed lateness, replay needs, failure handling, and cost.`,
    caption: "A practical decision rule for processing mode.",
    result: [
      { pattern: "Batch", best_for: "Daily metrics, reconciliations, historical backfills" },
      { pattern: "Streaming", best_for: "Alerts, live counters, time-sensitive decisions" },
      { pattern: "Micro-batch", best_for: "Near-real-time use cases with simpler operations" },
    ],
    steps: [
      ["Clarify freshness", "Ask how quickly the data must be available."],
      ["Check replay needs", "Backfills and corrections are easier with batch-friendly storage."],
      ["Explain tradeoff", "Streaming buys latency at the cost of complexity."],
    ],
    flow: ["Event", "Buffer", "Process", "Late data", "Serve"],
  },
  {
    title: "ETL vs ELT",
    module: "Engineering Fundamentals",
    practiceMode: "text",
    kind: "Architecture",
    focus: "Transform location",
    summary: "Know where transformation happens and why modern warehouses often prefer ELT.",
    plain:
      "ETL transforms data before loading it into the warehouse. ELT loads raw data first, then transforms inside the warehouse or lakehouse. ELT is common because storage is cheaper and warehouses are powerful.",
    concepts: [
      ["ETL", "Good when data must be cleaned or reduced before it reaches storage."],
      ["ELT", "Good for auditability, replay, and flexible downstream transformations."],
      ["Raw retention", "Keeping raw data helps debugging, backfills, and future use cases."],
    ],
    contextTitle: "Layered warehouse",
    contextNote: "A layered answer sounds more mature than just saying 'clean the data'.",
    contextCards: [
      ["Raw", "Exact copy from source with minimal change"],
      ["Staging", "Typed, renamed, lightly cleaned records"],
      ["Marts", "Business-ready facts, dimensions, and metrics"],
      ["Serving", "Dashboards, notebooks, exports, ML features"],
    ],
    artifact: `ELT pattern:
  Extract from source
  Load raw data
  Transform into staging
  Transform into marts
  Serve trusted datasets

Main benefit:
  raw data remains available for audits, reprocessing, and debugging.`,
    caption: "Explain ELT as a layered, replayable workflow.",
    result: [
      { layer: "Raw", purpose: "Preserve source truth" },
      { layer: "Staging", purpose: "Standardise types and names" },
      { layer: "Marts", purpose: "Model analytics-ready business concepts" },
    ],
    steps: [
      ["Load raw first", "Preserve source data before business logic changes it."],
      ["Transform in layers", "Separate technical cleanup from business modelling."],
      ["Keep lineage", "Make it possible to trace output metrics back to sources."],
    ],
    flow: ["Extract", "Load raw", "Stage", "Model", "Serve"],
  },
  {
    title: "Modelling and storage",
    module: "Engineering Fundamentals",
    practiceMode: "text",
    kind: "Data modelling",
    focus: "Grain",
    summary: "Design tables and storage around query patterns, history, and business meaning.",
    plain:
      "Data modelling is deciding what one row represents, how tables relate, and how consumers query them. Good answers mention grain, primary keys, facts, dimensions, partitions, and file formats.",
    concepts: [
      ["Grain", "Define what one row represents before choosing columns."],
      ["Facts and dimensions", "Facts hold measurable events. Dimensions describe entities."],
      ["Storage choices", "Partitioning, columnar formats, and clustering can reduce scan cost."],
    ],
    contextTitle: "Model design",
    contextNote: "This is where SQL knowledge connects to warehouse design.",
    contextCards: [
      ["Fact table", "orders: one row per order event"],
      ["Dimension table", "customers: one row per customer"],
      ["Partition", "order_date for time-based queries"],
      ["Format", "Columnar storage such as Parquet for analytics"],
    ],
    artifact: `fact_orders
  grain: one row per order
  keys: order_id, customer_id
  measures: amount
  partition: order_date

dim_customers
  grain: one row per customer
  attributes: city, segment, signup_date`,
    caption: "A simple analytics model for orders and customers.",
    result: [
      { concept: "Fact", example: "orders with amount and order_date" },
      { concept: "Dimension", example: "customers with city and segment" },
      { concept: "Partition", example: "order_date for pruning scans" },
    ],
    steps: [
      ["Define grain", "Say exactly what one row represents."],
      ["Separate measures and attributes", "Facts measure activity; dimensions describe entities."],
      ["Optimise for access", "Mention partitions or columnar formats when data grows."],
    ],
    visualCards: [
      ["Fact orders", "order_id, customer_id, amount, date"],
      ["Dim customers", "customer_id, city, segment"],
      ["Analytics query", "revenue by city, segment, date"],
    ],
  },
  {
    title: "Pipeline architecture",
    module: "Pipeline Reliability",
    practiceMode: "text",
    kind: "System design",
    focus: "Flow",
    summary: "Design a simple pipeline from source to trusted analytical output.",
    plain:
      "A pipeline answer should include the source, ingestion method, storage layers, transformations, validation, orchestration, monitoring, and consumers. Interviewers want to see ordered thinking.",
    concepts: [
      ["Source to serving", "Trace data from the system of record to the final user-facing dataset."],
      ["Contracts", "Know expected schemas, freshness, and ownership boundaries."],
      ["Operational path", "A design is incomplete without retries, alerts, and recovery."],
    ],
    contextTitle: "Design prompt",
    contextNote: "Use this pattern for open-ended graduate interview questions.",
    contextCards: [
      ["Source", "App database or event stream"],
      ["Landing", "Raw immutable storage"],
      ["Transform", "Staging then marts"],
      ["Serve", "BI dashboard or product dataset"],
    ],
    artifact: `Pipeline design answer:
  1. Identify source and expected volume.
  2. Land raw data with metadata.
  3. Validate schema and freshness.
  4. Transform into curated tables.
  5. Orchestrate dependencies.
  6. Monitor quality, runtime, and failures.
  7. Document ownership and consumers.`,
    caption: "A repeatable structure for system design answers.",
    result: [
      { stage: "Ingest", concern: "schema, volume, credentials, retries" },
      { stage: "Transform", concern: "grain, dedupe, joins, business rules" },
      { stage: "Operate", concern: "quality, monitoring, backfills, alerts" },
    ],
    steps: [
      ["Draw the data path", "Source, raw, staging, mart, consumer."],
      ["Add reliability", "Validation, retries, alerting, ownership."],
      ["State tradeoffs", "Batch vs streaming, cost vs freshness, simplicity vs flexibility."],
    ],
    flow: ["Source", "Raw", "Validate", "Transform", "Mart", "Consumer"],
  },
  {
    title: "Orchestration",
    module: "Pipeline Reliability",
    practiceMode: "text",
    kind: "Operations",
    focus: "Dependencies",
    summary: "Coordinate jobs so data arrives in the right order and failures are recoverable.",
    plain:
      "Orchestration is how you schedule and coordinate pipeline tasks. A good answer covers dependencies, retries, idempotency, backfills, alerts, and avoiding silent partial failures.",
    concepts: [
      ["DAGs", "Tasks are nodes and dependencies define valid execution order."],
      ["Retries", "Transient failures should retry, but repeated failures should alert."],
      ["Idempotency", "Rerunning a task should not duplicate or corrupt data."],
    ],
    contextTitle: "DAG thinking",
    contextNote: "Graduate interviews often test whether you can reason through job order and failure.",
    contextCards: [
      ["Extract", "Pull source data for a date"],
      ["Validate", "Check schema and counts"],
      ["Transform", "Build staging and marts"],
      ["Publish", "Expose only after checks pass"],
    ],
    artifact: `orders_extract
  -> orders_validate
  -> orders_stage
  -> customer_revenue_mart
  -> publish_dashboard_dataset

Failure rule:
  do not publish downstream tables if validation fails.`,
    caption: "A small DAG with validation before publishing.",
    result: [
      { idea: "Dependency", example: "mart waits for staging" },
      { idea: "Retry", example: "network extract can retry" },
      { idea: "Alert", example: "quality failure notifies owner" },
    ],
    steps: [
      ["Define dependencies", "Which task must finish before another starts?"],
      ["Handle failure", "Retries for transient failures, alerts for persistent issues."],
      ["Protect outputs", "Publish only after upstream validation succeeds."],
    ],
    visualCards: [
      ["extract", "source pull"],
      ["validate", "schema and counts"],
      ["stage", "typed records"],
      ["mart", "business table"],
      ["publish", "consumer-ready output"],
    ],
  },
  {
    title: "Data quality",
    module: "Pipeline Reliability",
    practiceMode: "text",
    kind: "Reliability",
    focus: "Trust",
    summary: "Know the checks that make data trustworthy before people use it.",
    plain:
      "Data quality is about preventing bad data from quietly becoming a business metric. Useful checks include schema, nulls, uniqueness, referential integrity, accepted values, row counts, freshness, and anomaly detection.",
    concepts: [
      ["Validity", "Types, ranges, accepted values, and required fields."],
      ["Completeness", "Expected rows arrived and key columns are not unexpectedly NULL."],
      ["Consistency", "Keys match across tables and totals reconcile with source systems."],
    ],
    contextTitle: "Quality gates",
    contextNote: "Tie checks to business impact: wrong data can create wrong decisions.",
    contextCards: [
      ["Schema", "Columns and types are as expected"],
      ["Freshness", "Latest partition arrived on time"],
      ["Uniqueness", "Primary keys are not duplicated"],
      ["Referential integrity", "Foreign keys match parent records"],
    ],
    artifact: `Example checks for orders:
  order_id is unique
  customer_id is not null
  amount >= 0
  status in ('paid', 'refunded')
  today's partition arrived before 8am
  customer_id exists in customers when required`,
    caption: "Concrete data quality checks for an orders dataset.",
    result: [
      { check: "Uniqueness", catches: "duplicate order rows" },
      { check: "Freshness", catches: "late or missing loads" },
      { check: "Accepted values", catches: "unexpected status values" },
      { check: "Referential integrity", catches: "broken joins" },
    ],
    steps: [
      ["Identify critical fields", "Keys, amounts, timestamps, and status fields usually matter most."],
      ["Choose checks", "Use schema, null, uniqueness, range, and freshness checks."],
      ["Decide response", "Fail fast, quarantine, alert, or publish with warning depending on severity."],
    ],
    visualCards: [
      ["Schema gate", "right columns and types"],
      ["Quality gate", "valid keys and values"],
      ["Freshness gate", "arrived on time"],
      ["Publish gate", "safe for consumers"],
    ],
  },
  {
    title: "Monitoring and backfills",
    module: "Pipeline Reliability",
    practiceMode: "text",
    kind: "Operations",
    focus: "Recovery",
    summary: "Explain how you detect pipeline problems and safely repair historical data.",
    plain:
      "Monitoring tells you when data is late, wrong, expensive, or failing. Backfills repair historical partitions after code changes, source fixes, or missed runs. Safe backfills are idempotent and scoped.",
    concepts: [
      ["Monitoring", "Track freshness, row counts, runtime, errors, and cost."],
      ["Alerting", "Send actionable alerts with owner, dataset, severity, and run link."],
      ["Backfills", "Rerun historical partitions without duplicating records or breaking consumers."],
    ],
    contextTitle: "Operational readiness",
    contextNote: "This section makes the app feel more like real data engineering, not only coursework.",
    contextCards: [
      ["Freshness", "Is the latest data available?"],
      ["Volume", "Did row counts change unexpectedly?"],
      ["Runtime", "Is the job slower than normal?"],
      ["Backfill", "Can historical partitions be repaired safely?"],
    ],
    artifact: `A safe backfill plan:
  1. Identify affected date range.
  2. Run into temporary or partition-scoped outputs.
  3. Validate row counts and key metrics.
  4. Swap or overwrite partitions.
  5. Notify consumers if metrics changed.`,
    caption: "A practical recovery plan after a bad pipeline run.",
    result: [
      { signal: "Freshness SLA missed", action: "alert owner and inspect failed task" },
      { signal: "Row count anomaly", action: "compare source and previous partitions" },
      { signal: "Bad transform logic", action: "fix code and backfill affected dates" },
    ],
    steps: [
      ["Detect", "Use freshness, row count, runtime, and error metrics."],
      ["Diagnose", "Find whether source, transform, orchestration, or infrastructure failed."],
      ["Repair", "Backfill scoped partitions and validate before publishing."],
    ],
    flow: ["Alert", "Triage", "Fix", "Backfill", "Validate", "Publish"],
  },
  {
    title: "Python transformations",
    module: "Python and Communication",
    practiceMode: "text",
    kind: "Coding",
    focus: "Data manipulation",
    summary: "Prepare for simple Python tasks involving records, files, dictionaries, and aggregation.",
    plain:
      "Graduate interviews often include small coding tasks. The goal is clear data manipulation: read records, filter rows, group by keys, handle missing values, and explain complexity.",
    concepts: [
      ["Records", "Use dictionaries or small objects to represent rows."],
      ["Grouping", "Use defaultdict or normal dictionaries for counts and sums."],
      ["Clarity", "Readable loops beat clever one-liners under interview pressure."],
    ],
    contextTitle: "Coding patterns",
    contextNote: "This complements SQL: the same grain and grouping ideas appear in Python.",
    contextCards: [
      ["Filter", "Keep records matching a condition"],
      ["Map", "Create new fields or cleaned values"],
      ["Group", "Aggregate by customer, date, status, or city"],
      ["Validate", "Handle missing or malformed records"],
    ],
    artifact: `from collections import defaultdict

revenue_by_customer = defaultdict(float)

for order in orders:
    if order["status"] == "paid":
        revenue_by_customer[order["customer_id"]] += order["amount"]`,
    caption: "A simple Python grouping pattern.",
    result: [
      { pattern: "Filter", example: "status == 'paid'" },
      { pattern: "Group", example: "customer_id as dictionary key" },
      { pattern: "Aggregate", example: "add amount to running total" },
    ],
    steps: [
      ["State input shape", "List of dictionaries, CSV rows, JSON records, or DataFrame."],
      ["Choose structure", "Use dict/defaultdict for grouping and aggregation."],
      ["Handle edge cases", "Missing keys, bad types, empty inputs, duplicates."],
    ],
    visualCards: [
      ["list[dict]", "input rows"],
      ["filter", "paid only"],
      ["defaultdict", "group by key"],
      ["result", "totals per customer"],
    ],
  },
  {
    title: "Testing transformations",
    module: "Python and Communication",
    practiceMode: "text",
    kind: "Testing",
    focus: "Correctness",
    summary: "Show that you know how to prove transformations work, not just write them.",
    plain:
      "Testing data transformations means checking the logic with small known inputs, edge cases, and data quality expectations. This is one of the strongest ways to sound practical in an interview.",
    concepts: [
      ["Unit tests", "Small inputs with expected outputs for transformation functions."],
      ["Edge cases", "Empty input, NULL values, duplicates, late records, invalid types."],
      ["Data tests", "Production checks for uniqueness, freshness, accepted values, and reconciliation."],
    ],
    contextTitle: "Testing layers",
    contextNote: "Mention both code tests and data quality checks.",
    contextCards: [
      ["Unit", "Function logic on tiny datasets"],
      ["Integration", "Pipeline stages work together"],
      ["Data quality", "Production data meets expectations"],
      ["Regression", "Old bugs do not return"],
    ],
    artifact: `Test case idea:
  input:
    paid order: amount 40
    refunded order: amount 75
  expected:
    paid_revenue = 40

This catches accidentally including refunded orders in revenue.`,
    caption: "A transformation test with a known expected result.",
    result: [
      { test_type: "Unit", catches: "logic mistakes" },
      { test_type: "Data quality", catches: "bad production data" },
      { test_type: "Regression", catches: "bugs returning later" },
    ],
    steps: [
      ["Create tiny input", "Use the smallest dataset that proves the rule."],
      ["Assert expected output", "Make correctness explicit."],
      ["Add edge cases", "Test missing, duplicate, invalid, and empty data."],
    ],
    visualCards: [
      ["Known input", "tiny fixture"],
      ["Transform", "business logic"],
      ["Expected output", "assert result"],
      ["Production check", "freshness and uniqueness"],
    ],
  },
  {
    title: "Project storytelling",
    module: "Python and Communication",
    practiceMode: "text",
    kind: "Communication",
    focus: "Experience",
    summary: "Turn your projects into clear technical stories interviewers can follow.",
    plain:
      "Interviewers need to understand what you built, why it mattered, what tradeoffs you made, and what you learned. A strong story is specific about data, architecture, challenges, and impact.",
    concepts: [
      ["STAR structure", "Situation, task, action, result keeps answers organised."],
      ["Technical depth", "Mention data shape, pipeline design, tools, tests, and failure handling."],
      ["Reflection", "Explain tradeoffs and what you would improve next."],
    ],
    contextTitle: "Showcase mode",
    contextNote: "This topic is useful if you show the app to interviewers.",
    contextCards: [
      ["Problem", "What user or business need existed?"],
      ["Architecture", "How did data move through the system?"],
      ["Tradeoff", "What alternatives did you consider?"],
      ["Impact", "What changed because of the project?"],
    ],
    artifact: `Project answer structure:
  Situation: what problem existed
  Task: what you were responsible for
  Action: architecture, data model, code, tests, tradeoffs
  Result: outcome, metric, lesson, next improvement`,
    caption: "A clear structure for explaining technical projects.",
    result: [
      { part: "Situation", purpose: "context" },
      { part: "Action", purpose: "technical decisions" },
      { part: "Result", purpose: "impact and learning" },
    ],
    steps: [
      ["Start with context", "Describe the problem in one sentence."],
      ["Go technical", "Explain architecture, data, and key decisions."],
      ["Close with impact", "State result, lesson, and improvement."],
    ],
    flow: ["Problem", "Data", "Design", "Build", "Test", "Impact"],
  },
  {
    title: "Tradeoff answers",
    module: "Python and Communication",
    practiceMode: "text",
    kind: "Communication",
    focus: "Judgement",
    summary: "Practise explaining tradeoffs rather than giving one-word technology answers.",
    plain:
      "Technical interviewers often care less about the tool you choose and more about your reasoning. Good tradeoff answers compare options using data volume, latency, cost, complexity, reliability, and team context.",
    concepts: [
      ["Decision criteria", "Use freshness, volume, correctness, cost, complexity, and ownership."],
      ["Recommendation", "Pick an option after explaining the tradeoff."],
      ["Assumptions", "State what you are assuming and what would change your answer."],
    ],
    contextTitle: "Tradeoff frame",
    contextNote: "This helps you sound like someone who can work inside real engineering constraints.",
    contextCards: [
      ["Option A", "Simple, cheaper, slower, easier to operate"],
      ["Option B", "Faster, more flexible, more complex"],
      ["Risks", "Failure modes, cost, late data, team knowledge"],
      ["Decision", "Recommend based on requirements"],
    ],
    artifact: `Tradeoff answer template:
  If the requirement is X, I would choose A because...
  The tradeoff is...
  If the requirement changed to Y, I would reconsider B because...
  I would validate this by measuring...`,
    caption: "A reusable pattern for judgement questions.",
    result: [
      { criterion: "Freshness", question: "How quickly is data needed?" },
      { criterion: "Reliability", question: "What happens if it fails?" },
      { criterion: "Cost", question: "What does it cost to run and maintain?" },
      { criterion: "Complexity", question: "Can the team operate it?" },
    ],
    steps: [
      ["Name options", "Show you see more than one path."],
      ["Compare criteria", "Use concrete dimensions, not vague preference."],
      ["Recommend", "Pick one and state when you would change your mind."],
    ],
    visualCards: [
      ["Freshness", "seconds vs daily"],
      ["Cost", "compute and storage"],
      ["Reliability", "failure handling"],
      ["Complexity", "team can operate it"],
    ],
  }
);

const practiceBank = {
  SELECT: [
    ex("Return customer_id and name for every customer.", `SELECT customer_id, name FROM customers;`, [selectColumns("customer_id", "name"), fromTable("customers"), noSelectStar()], pickColumns(customers, ["customer_id", "name"])),
    ex("Return each customer's name and city.", `SELECT name, city FROM customers;`, [selectColumns("name", "city"), fromTable("customers"), noSelectStar()], pickColumns(customers, ["name", "city"])),
    ex("Return order_id and amount for every order.", `SELECT order_id, amount FROM orders;`, [selectColumns("order_id", "amount"), fromTable("orders"), noSelectStar()], pickColumns(orders, ["order_id", "amount"])),
    ex("Return status and channel for every order.", `SELECT status, channel FROM orders;`, [selectColumns("status", "channel"), fromTable("orders"), noSelectStar()], pickColumns(orders, ["status", "channel"])),
    ex("Return order_id and amount with a calculated amount_with_gst column using amount * 1.1.", `SELECT order_id, amount * 1.1 AS amount_with_gst FROM orders;`, [selectColumns("order_id", "amount"), containsRule("Calculate amount * 1.1", [/amount\s*\*\s*1\.1|1\.1\s*\*\s*amount/]), aliasRule("amount_with_gst"), fromTable("orders")], orders.map((order) => ({ order_id: order.order_id, amount_with_gst: Number((order.amount * 1.1).toFixed(1)) })), "Aliases make calculated columns easier to explain."),
    ex("Return name as customer_name and city from customers.", `SELECT name AS customer_name, city FROM customers;`, [selectColumns("name", "city"), aliasRule("customer_name"), fromTable("customers"), noSelectStar()], customers.map((customer) => ({ customer_name: customer.name, city: customer.city }))),
    ex("Return signup_date for every customer.", `SELECT signup_date FROM customers;`, [selectColumns("signup_date"), fromTable("customers"), noSelectStar()], pickColumns(customers, ["signup_date"])),
    ex("Return order_id and order_date for every order.", `SELECT order_id, order_date FROM orders;`, [selectColumns("order_id", "order_date"), fromTable("orders"), noSelectStar()], pickColumns(orders, ["order_id", "order_date"])),
    ex("Return customer_id, segment, and city from customers.", `SELECT customer_id, segment, city FROM customers;`, [selectColumns("customer_id", "segment", "city"), fromTable("customers"), noSelectStar()], pickColumns(customers, ["customer_id", "segment", "city"])),
    ex("Return order_id, customer_id, and channel from orders.", `SELECT order_id, customer_id, channel FROM orders;`, [selectColumns("order_id", "customer_id", "channel"), fromTable("orders"), noSelectStar()], pickColumns(orders, ["order_id", "customer_id", "channel"])),
  ],
  WHERE: [
    ex("Return paid orders only.", `SELECT order_id, status, amount FROM orders WHERE status = 'paid';`, [selectColumns("order_id", "status", "amount"), fromTable("orders"), whereRule("Filter status = 'paid'", /status\s*=\s*'paid'/)], orders.filter((order) => order.status === "paid").map(({ order_id, status, amount }) => ({ order_id, status, amount }))),
    ex("Return paid orders with amount greater than 30.", `SELECT order_id, customer_id, amount FROM orders WHERE status = 'paid' AND amount > 30;`, [selectColumns("order_id", "customer_id", "amount"), fromTable("orders"), whereRule("Filter paid and amount > 30", [/status\s*=\s*'paid'/, /amount\s*>\s*30/])], orders.filter((order) => order.status === "paid" && order.amount > 30).map(({ order_id, customer_id, amount }) => ({ order_id, customer_id, amount }))),
    ex("Return app orders only.", `SELECT order_id, channel FROM orders WHERE channel = 'app';`, [selectColumns("order_id", "channel"), fromTable("orders"), whereRule("Filter channel = 'app'", /channel\s*=\s*'app'/)], orders.filter((order) => order.channel === "app").map(({ order_id, channel }) => ({ order_id, channel }))),
    ex("Return customers in Sydney.", `SELECT name, city FROM customers WHERE city = 'Sydney';`, [selectColumns("name", "city"), fromTable("customers"), whereRule("Filter city = 'Sydney'", /city\s*=\s*'sydney'/)], customers.filter((customer) => customer.city === "Sydney").map(({ name, city }) => ({ name, city }))),
    ex("Return student customers.", `SELECT customer_id, name, segment FROM customers WHERE segment = 'Student';`, [selectColumns("customer_id", "name", "segment"), fromTable("customers"), whereRule("Filter segment = 'Student'", /segment\s*=\s*'student'/)], customers.filter((customer) => customer.segment === "Student").map(({ customer_id, name, segment }) => ({ customer_id, name, segment }))),
    ex("Return orders with amount at least 60.", `SELECT order_id, amount FROM orders WHERE amount >= 60;`, [selectColumns("order_id", "amount"), fromTable("orders"), whereRule("Filter amount >= 60", /amount\s*>=\s*60/)], orders.filter((order) => order.amount >= 60).map(({ order_id, amount }) => ({ order_id, amount }))),
    ex("Return orders that are not refunded.", `SELECT order_id, status FROM orders WHERE status <> 'refunded';`, [selectColumns("order_id", "status"), fromTable("orders"), whereRule("Exclude refunded status", /status\s*(<>|!=)\s*'refunded'/)], orders.filter((order) => order.status !== "refunded").map(({ order_id, status }) => ({ order_id, status }))),
    ex("Return orders for customer_id 1 or 2.", `SELECT order_id, customer_id FROM orders WHERE customer_id IN (1, 2);`, [selectColumns("order_id", "customer_id"), fromTable("orders"), whereRule("Use IN for customer_id 1 or 2", /customer_id\s+in\s*\(\s*1\s*,\s*2\s*\)/)], orders.filter((order) => [1, 2].includes(order.customer_id)).map(({ order_id, customer_id }) => ({ order_id, customer_id }))),
    ex("Return orders on or after 2026-01-07.", `SELECT order_id, order_date FROM orders WHERE order_date >= '2026-01-07';`, [selectColumns("order_id", "order_date"), fromTable("orders"), whereRule("Filter order_date >= '2026-01-07'", /order_date\s*>=\s*'2026-01-07'/)], orders.filter((order) => order.order_date >= "2026-01-07").map(({ order_id, order_date }) => ({ order_id, order_date }))),
    ex("Return customers who are not in Perth.", `SELECT name, city FROM customers WHERE city <> 'Perth';`, [selectColumns("name", "city"), fromTable("customers"), whereRule("Exclude Perth", /city\s*(<>|!=)\s*'perth'/)], customers.filter((customer) => customer.city !== "Perth").map(({ name, city }) => ({ name, city }))),
  ],
  "ORDER BY": [
    ex("Return orders sorted by amount from highest to lowest.", `SELECT order_id, amount FROM orders ORDER BY amount DESC;`, [selectColumns("order_id", "amount"), fromTable("orders"), orderByRule("Sort amount DESC", [/amount/, /desc/])], [{ order_id: 103, amount: 75 }, { order_id: 104, amount: 60 }, { order_id: 101, amount: 42 }, { order_id: 102, amount: 18 }]),
    ex("Return orders sorted by amount from lowest to highest.", `SELECT order_id, amount FROM orders ORDER BY amount ASC;`, [selectColumns("order_id", "amount"), fromTable("orders"), orderByRule("Sort amount ASC", [/amount/, /asc/])], [{ order_id: 102, amount: 18 }, { order_id: 101, amount: 42 }, { order_id: 104, amount: 60 }, { order_id: 103, amount: 75 }]),
    ex("Return customers sorted alphabetically by name.", `SELECT customer_id, name FROM customers ORDER BY name ASC;`, [selectColumns("customer_id", "name"), fromTable("customers"), orderByRule("Sort name ASC", [/name/, /asc/])], pickColumns(customers, ["customer_id", "name"])),
    ex("Return the newest orders first.", `SELECT order_id, order_date FROM orders ORDER BY order_date DESC;`, [selectColumns("order_id", "order_date"), fromTable("orders"), orderByRule("Sort order_date DESC", [/order_date/, /desc/])], [{ order_id: 104, order_date: "2026-01-11" }, { order_id: 103, order_date: "2026-01-09" }, { order_id: 102, order_date: "2026-01-07" }, { order_id: 101, order_date: "2026-01-04" }]),
    ex("Return customers sorted by city.", `SELECT name, city FROM customers ORDER BY city ASC;`, [selectColumns("name", "city"), fromTable("customers"), orderByRule("Sort city ASC", [/city/, /asc/])], [...customers].sort((a, b) => a.city.localeCompare(b.city)).map(({ name, city }) => ({ name, city }))),
    ex("Return orders sorted by status, then amount high to low.", `SELECT order_id, status, amount FROM orders ORDER BY status ASC, amount DESC;`, [selectColumns("order_id", "status", "amount"), fromTable("orders"), orderByRule("Sort status then amount DESC", [/status/, /amount/, /desc/])], [{ order_id: 104, status: "paid", amount: 60 }, { order_id: 101, status: "paid", amount: 42 }, { order_id: 102, status: "paid", amount: 18 }, { order_id: 103, status: "refunded", amount: 75 }]),
    ex("Return newest customer signups first.", `SELECT name, signup_date FROM customers ORDER BY signup_date DESC;`, [selectColumns("name", "signup_date"), fromTable("customers"), orderByRule("Sort signup_date DESC", [/signup_date/, /desc/])], [...customers].sort((a, b) => b.signup_date.localeCompare(a.signup_date)).map(({ name, signup_date }) => ({ name, signup_date }))),
    ex("Return the top two orders by amount.", `SELECT order_id, amount FROM orders ORDER BY amount DESC LIMIT 2;`, [selectColumns("order_id", "amount"), fromTable("orders"), orderByRule("Sort amount DESC", [/amount/, /desc/]), limitRule(2)], [{ order_id: 103, amount: 75 }, { order_id: 104, amount: 60 }]),
    ex("Return orders sorted by customer_id, then newest order_date first.", `SELECT customer_id, order_id, order_date FROM orders ORDER BY customer_id ASC, order_date DESC;`, [selectColumns("customer_id", "order_id", "order_date"), fromTable("orders"), orderByRule("Sort customer_id then order_date DESC", [/customer_id/, /order_date/, /desc/])], [{ customer_id: 1, order_id: 102, order_date: "2026-01-07" }, { customer_id: 1, order_id: 101, order_date: "2026-01-04" }, { customer_id: 2, order_id: 103, order_date: "2026-01-09" }, { customer_id: 5, order_id: 104, order_date: "2026-01-11" }]),
    ex("Return orders sorted by channel, then order_id.", `SELECT order_id, channel FROM orders ORDER BY channel ASC, order_id ASC;`, [selectColumns("order_id", "channel"), fromTable("orders"), orderByRule("Sort channel then order_id", [/channel/, /order_id/])], [{ order_id: 101, channel: "app" }, { order_id: 104, channel: "app" }, { order_id: 103, channel: "store" }, { order_id: 102, channel: "web" }]),
  ],
  "GROUP BY": [
    ex("Calculate total spend per customer_id.", `SELECT customer_id, SUM(amount) AS total_spend FROM orders GROUP BY customer_id;`, [selectColumns("customer_id"), aggregateRule("sum", "amount"), aliasRule("total_spend"), fromTable("orders"), groupByRule("customer_id")], [{ customer_id: 1, total_spend: 60 }, { customer_id: 2, total_spend: 75 }, { customer_id: 5, total_spend: 60 }]),
    ex("Count orders by status.", `SELECT status, COUNT(*) AS order_count FROM orders GROUP BY status;`, [selectColumns("status"), aggregateRule("count", "*"), aliasRule("order_count"), fromTable("orders"), groupByRule("status")], [{ status: "paid", order_count: 3 }, { status: "refunded", order_count: 1 }]),
    ex("Calculate revenue by channel.", `SELECT channel, SUM(amount) AS revenue FROM orders GROUP BY channel;`, [selectColumns("channel"), aggregateRule("sum", "amount"), aliasRule("revenue"), fromTable("orders"), groupByRule("channel")], [{ channel: "app", revenue: 102 }, { channel: "web", revenue: 18 }, { channel: "store", revenue: 75 }]),
    ex("Calculate average order amount per customer_id.", `SELECT customer_id, AVG(amount) AS avg_amount FROM orders GROUP BY customer_id;`, [selectColumns("customer_id"), aggregateRule("avg", "amount"), aliasRule("avg_amount"), fromTable("orders"), groupByRule("customer_id")], [{ customer_id: 1, avg_amount: 30 }, { customer_id: 2, avg_amount: 75 }, { customer_id: 5, avg_amount: 60 }]),
    ex("Count orders per customer_id.", `SELECT customer_id, COUNT(*) AS order_count FROM orders GROUP BY customer_id;`, [selectColumns("customer_id"), aggregateRule("count", "*"), aliasRule("order_count"), fromTable("orders"), groupByRule("customer_id")], [{ customer_id: 1, order_count: 2 }, { customer_id: 2, order_count: 1 }, { customer_id: 5, order_count: 1 }]),
    ex("Find the max order amount by status.", `SELECT status, MAX(amount) AS max_amount FROM orders GROUP BY status;`, [selectColumns("status"), aggregateRule("max", "amount"), aliasRule("max_amount"), fromTable("orders"), groupByRule("status")], [{ status: "paid", max_amount: 60 }, { status: "refunded", max_amount: 75 }]),
    ex("Find the earliest order date per customer_id.", `SELECT customer_id, MIN(order_date) AS first_order_date FROM orders GROUP BY customer_id;`, [selectColumns("customer_id"), aggregateRule("min", "order_date"), aliasRule("first_order_date"), fromTable("orders"), groupByRule("customer_id")], [{ customer_id: 1, first_order_date: "2026-01-04" }, { customer_id: 2, first_order_date: "2026-01-09" }, { customer_id: 5, first_order_date: "2026-01-11" }]),
    ex("Count paid orders per customer_id.", `SELECT customer_id, COUNT(*) AS paid_orders FROM orders WHERE status = 'paid' GROUP BY customer_id;`, [selectColumns("customer_id"), aggregateRule("count", "*"), aliasRule("paid_orders"), fromTable("orders"), whereRule("Filter paid rows", /status\s*=\s*'paid'/), groupByRule("customer_id")], [{ customer_id: 1, paid_orders: 2 }, { customer_id: 5, paid_orders: 1 }]),
    ex("Count customers by city.", `SELECT city, COUNT(*) AS customer_count FROM customers GROUP BY city;`, [selectColumns("city"), aggregateRule("count", "*"), aliasRule("customer_count"), fromTable("customers"), groupByRule("city")], customers.map(({ city }) => ({ city, customer_count: 1 }))),
    ex("Count customers by segment.", `SELECT segment, COUNT(*) AS customer_count FROM customers GROUP BY segment;`, [selectColumns("segment"), aggregateRule("count", "*"), aliasRule("customer_count"), fromTable("customers"), groupByRule("segment")], [{ segment: "Student", customer_count: 2 }, { segment: "Graduate", customer_count: 1 }, { segment: "Career switcher", customer_count: 1 }]),
  ],
  HAVING: [
    ex("Find customer_id values with at least two orders.", `SELECT customer_id, COUNT(*) AS order_count FROM orders GROUP BY customer_id HAVING COUNT(*) >= 2;`, [selectColumns("customer_id"), aggregateRule("count", "*"), fromTable("orders"), groupByRule("customer_id"), havingRule("Require COUNT(*) >= 2", /count\s*\(\s*\*\s*\)\s*>=\s*2/)], [{ customer_id: 1, order_count: 2 }]),
    ex("Find customer_id values with total spend greater than 50.", `SELECT customer_id, SUM(amount) AS total_spend FROM orders GROUP BY customer_id HAVING SUM(amount) > 50;`, [selectColumns("customer_id"), aggregateRule("sum", "amount"), fromTable("orders"), groupByRule("customer_id"), havingRule("Require SUM(amount) > 50", /sum\s*\(\s*amount\s*\)\s*>\s*50/)], [{ customer_id: 1, total_spend: 60 }, { customer_id: 2, total_spend: 75 }, { customer_id: 5, total_spend: 60 }]),
    ex("Find statuses with at least two orders.", `SELECT status, COUNT(*) AS order_count FROM orders GROUP BY status HAVING COUNT(*) >= 2;`, [selectColumns("status"), aggregateRule("count", "*"), fromTable("orders"), groupByRule("status"), havingRule("Require COUNT(*) >= 2", /count\s*\(\s*\*\s*\)\s*>=\s*2/)], [{ status: "paid", order_count: 3 }]),
    ex("Find channels with exactly one order.", `SELECT channel, COUNT(*) AS order_count FROM orders GROUP BY channel HAVING COUNT(*) = 1;`, [selectColumns("channel"), aggregateRule("count", "*"), fromTable("orders"), groupByRule("channel"), havingRule("Require COUNT(*) = 1", /count\s*\(\s*\*\s*\)\s*=\s*1/)], [{ channel: "web", order_count: 1 }, { channel: "store", order_count: 1 }]),
    ex("Find customer_id values with average amount above 50.", `SELECT customer_id, AVG(amount) AS avg_amount FROM orders GROUP BY customer_id HAVING AVG(amount) > 50;`, [selectColumns("customer_id"), aggregateRule("avg", "amount"), fromTable("orders"), groupByRule("customer_id"), havingRule("Require AVG(amount) > 50", /avg\s*\(\s*amount\s*\)\s*>\s*50/)], [{ customer_id: 2, avg_amount: 75 }, { customer_id: 5, avg_amount: 60 }]),
    ex("After joining customers to paid orders, find cities with paid revenue at least 40.", `SELECT c.city, SUM(o.amount) AS revenue FROM customers c JOIN orders o ON c.customer_id = o.customer_id WHERE o.status = 'paid' GROUP BY c.city HAVING SUM(o.amount) >= 40;`, [selectColumns("city"), aggregateRule("sum", "amount"), fromTable("customers"), joinRule("orders"), onCustomerId(), whereRule("Filter paid orders", /status\s*=\s*'paid'/), groupByRule("city"), havingRule("Require SUM(amount) >= 40", /sum\s*\(\s*(o\.)?amount\s*\)\s*>=\s*40/)], [{ city: "Sydney", revenue: 60 }], "HAVING is the group-level revenue filter."),
    ex("Find statuses with total amount above 100.", `SELECT status, SUM(amount) AS total_amount FROM orders GROUP BY status HAVING SUM(amount) > 100;`, [selectColumns("status"), aggregateRule("sum", "amount"), fromTable("orders"), groupByRule("status"), havingRule("Require SUM(amount) > 100", /sum\s*\(\s*amount\s*\)\s*>\s*100/)], [{ status: "paid", total_amount: 120 }]),
    ex("Find segments with at least two customers.", `SELECT segment, COUNT(*) AS customer_count FROM customers GROUP BY segment HAVING COUNT(*) >= 2;`, [selectColumns("segment"), aggregateRule("count", "*"), fromTable("customers"), groupByRule("segment"), havingRule("Require COUNT(*) >= 2", /count\s*\(\s*\*\s*\)\s*>=\s*2/)], [{ segment: "Student", customer_count: 2 }]),
    ex("Find customer_id values where the max order amount is at least 60.", `SELECT customer_id, MAX(amount) AS max_amount FROM orders GROUP BY customer_id HAVING MAX(amount) >= 60;`, [selectColumns("customer_id"), aggregateRule("max", "amount"), fromTable("orders"), groupByRule("customer_id"), havingRule("Require MAX(amount) >= 60", /max\s*\(\s*amount\s*\)\s*>=\s*60/)], [{ customer_id: 2, max_amount: 75 }, { customer_id: 5, max_amount: 60 }]),
    ex("Find channels with revenue greater than 50.", `SELECT channel, SUM(amount) AS revenue FROM orders GROUP BY channel HAVING SUM(amount) > 50;`, [selectColumns("channel"), aggregateRule("sum", "amount"), fromTable("orders"), groupByRule("channel"), havingRule("Require SUM(amount) > 50", /sum\s*\(\s*amount\s*\)\s*>\s*50/)], [{ channel: "app", revenue: 102 }, { channel: "store", revenue: 75 }]),
  ],
  JOIN: [
    ex("Attach customer names to each matching order.", `SELECT c.name, o.order_id FROM customers c JOIN orders o ON c.customer_id = o.customer_id;`, [selectColumns("name", "order_id"), fromTable("customers"), joinRule("orders"), onCustomerId()], [{ name: "Ava", order_id: 101 }, { name: "Ava", order_id: 102 }, { name: "Ben", order_id: 103 }]),
    ex("Return customer name, order_id, and status for matching orders.", `SELECT c.name, o.order_id, o.status FROM customers c JOIN orders o ON c.customer_id = o.customer_id;`, [selectColumns("name", "order_id", "status"), fromTable("customers"), joinRule("orders"), onCustomerId()], [{ name: "Ava", order_id: 101, status: "paid" }, { name: "Ava", order_id: 102, status: "paid" }, { name: "Ben", order_id: 103, status: "refunded" }]),
    ex("Return customer city and order amount for matching orders.", `SELECT c.city, o.amount FROM customers c JOIN orders o ON c.customer_id = o.customer_id;`, [selectColumns("city", "amount"), fromTable("customers"), joinRule("orders"), onCustomerId()], [{ city: "Sydney", amount: 42 }, { city: "Sydney", amount: 18 }, { city: "Melbourne", amount: 75 }]),
    ex("Return paid matching orders with customer names.", `SELECT c.name, o.order_id, o.amount FROM customers c JOIN orders o ON c.customer_id = o.customer_id WHERE o.status = 'paid';`, [selectColumns("name", "order_id", "amount"), fromTable("customers"), joinRule("orders"), onCustomerId(), whereRule("Filter paid orders", /status\s*=\s*'paid'/)], [{ name: "Ava", order_id: 101, amount: 42 }, { name: "Ava", order_id: 102, amount: 18 }]),
    ex("Return refunded matching orders with customer names.", `SELECT c.name, o.order_id FROM customers c JOIN orders o ON c.customer_id = o.customer_id WHERE o.status = 'refunded';`, [selectColumns("name", "order_id"), fromTable("customers"), joinRule("orders"), onCustomerId(), whereRule("Filter refunded orders", /status\s*=\s*'refunded'/)], [{ name: "Ben", order_id: 103 }]),
    ex("Return customer names and order channels for matching orders.", `SELECT c.name, o.channel FROM customers c JOIN orders o ON c.customer_id = o.customer_id;`, [selectColumns("name", "channel"), fromTable("customers"), joinRule("orders"), onCustomerId()], [{ name: "Ava", channel: "app" }, { name: "Ava", channel: "web" }, { name: "Ben", channel: "store" }]),
    ex("Return matching orders above 40 with customer names.", `SELECT c.name, o.order_id, o.amount FROM customers c JOIN orders o ON c.customer_id = o.customer_id WHERE o.amount > 40;`, [selectColumns("name", "order_id", "amount"), fromTable("customers"), joinRule("orders"), onCustomerId(), whereRule("Filter amount > 40", /amount\s*>\s*40/)], [{ name: "Ava", order_id: 101, amount: 42 }, { name: "Ben", order_id: 103, amount: 75 }]),
    ex("Count matching orders per customer name.", `SELECT c.name, COUNT(*) AS order_count FROM customers c JOIN orders o ON c.customer_id = o.customer_id GROUP BY c.name;`, [selectColumns("name"), aggregateRule("count", "*"), aliasRule("order_count"), fromTable("customers"), joinRule("orders"), onCustomerId(), groupByRule("name")], [{ name: "Ava", order_count: 2 }, { name: "Ben", order_count: 1 }]),
    ex("Calculate matched order revenue by customer city.", `SELECT c.city, SUM(o.amount) AS revenue FROM customers c JOIN orders o ON c.customer_id = o.customer_id GROUP BY c.city;`, [selectColumns("city"), aggregateRule("sum", "amount"), aliasRule("revenue"), fromTable("customers"), joinRule("orders"), onCustomerId(), groupByRule("city")], [{ city: "Sydney", revenue: 60 }, { city: "Melbourne", revenue: 75 }]),
    ex("Return orders for student customers.", `SELECT c.name, o.order_id FROM customers c JOIN orders o ON c.customer_id = o.customer_id WHERE c.segment = 'Student';`, [selectColumns("name", "order_id"), fromTable("customers"), joinRule("orders"), onCustomerId(), whereRule("Filter student customers", /segment\s*=\s*'student'/)], [{ name: "Ava", order_id: 101 }, { name: "Ava", order_id: 102 }]),
  ],
  "LEFT JOIN": [
    ex("Return every customer with any matching order_id.", `SELECT c.name, o.order_id FROM customers c LEFT JOIN orders o ON c.customer_id = o.customer_id;`, [selectColumns("name", "order_id"), fromTable("customers"), leftJoinRule("orders"), onCustomerId()], [{ name: "Ava", order_id: 101 }, { name: "Ava", order_id: 102 }, { name: "Ben", order_id: 103 }, { name: "Chloe", order_id: null }, { name: "Dion", order_id: null }]),
    ex("Find customers with no orders.", `SELECT c.customer_id, c.name FROM customers c LEFT JOIN orders o ON c.customer_id = o.customer_id WHERE o.order_id IS NULL;`, [selectColumns("customer_id", "name"), fromTable("customers"), leftJoinRule("orders"), onCustomerId(), whereRule("Filter unmatched orders with IS NULL", /order_id\s+is\s+null/)], [{ customer_id: 3, name: "Chloe" }, { customer_id: 4, name: "Dion" }]),
    ex("Return every customer with order amount where available.", `SELECT c.name, o.amount FROM customers c LEFT JOIN orders o ON c.customer_id = o.customer_id;`, [selectColumns("name", "amount"), fromTable("customers"), leftJoinRule("orders"), onCustomerId()], [{ name: "Ava", amount: 42 }, { name: "Ava", amount: 18 }, { name: "Ben", amount: 75 }, { name: "Chloe", amount: null }, { name: "Dion", amount: null }]),
    ex("Count orders per customer, keeping customers with zero orders.", `SELECT c.name, COUNT(o.order_id) AS order_count FROM customers c LEFT JOIN orders o ON c.customer_id = o.customer_id GROUP BY c.name;`, [selectColumns("name"), aggregateRule("count", "order_id"), aliasRule("order_count"), fromTable("customers"), leftJoinRule("orders"), onCustomerId(), groupByRule("name")], [{ name: "Ava", order_count: 2 }, { name: "Ben", order_count: 1 }, { name: "Chloe", order_count: 0 }, { name: "Dion", order_count: 0 }]),
    ex("Calculate total spend per customer, keeping customers with no orders as NULL total.", `SELECT c.name, SUM(o.amount) AS total_spend FROM customers c LEFT JOIN orders o ON c.customer_id = o.customer_id GROUP BY c.name;`, [selectColumns("name"), aggregateRule("sum", "amount"), aliasRule("total_spend"), fromTable("customers"), leftJoinRule("orders"), onCustomerId(), groupByRule("name")], [{ name: "Ava", total_spend: 60 }, { name: "Ben", total_spend: 75 }, { name: "Chloe", total_spend: null }, { name: "Dion", total_spend: null }]),
    ex("Return every customer with order status where available.", `SELECT c.name, o.status FROM customers c LEFT JOIN orders o ON c.customer_id = o.customer_id;`, [selectColumns("name", "status"), fromTable("customers"), leftJoinRule("orders"), onCustomerId()], [{ name: "Ava", status: "paid" }, { name: "Ava", status: "paid" }, { name: "Ben", status: "refunded" }, { name: "Chloe", status: null }, { name: "Dion", status: null }]),
    ex("Return Sydney customers with any matching orders.", `SELECT c.name, o.order_id FROM customers c LEFT JOIN orders o ON c.customer_id = o.customer_id WHERE c.city = 'Sydney';`, [selectColumns("name", "order_id"), fromTable("customers"), leftJoinRule("orders"), onCustomerId(), whereRule("Filter city = 'Sydney'", /city\s*=\s*'sydney'/)], [{ name: "Ava", order_id: 101 }, { name: "Ava", order_id: 102 }]),
    ex("Return student customers with optional order_id values.", `SELECT c.name, o.order_id FROM customers c LEFT JOIN orders o ON c.customer_id = o.customer_id WHERE c.segment = 'Student';`, [selectColumns("name", "order_id"), fromTable("customers"), leftJoinRule("orders"), onCustomerId(), whereRule("Filter segment = 'Student'", /segment\s*=\s*'student'/)], [{ name: "Ava", order_id: 101 }, { name: "Ava", order_id: 102 }, { name: "Chloe", order_id: null }]),
    ex("Return every customer with order channel where available.", `SELECT c.name, o.channel FROM customers c LEFT JOIN orders o ON c.customer_id = o.customer_id;`, [selectColumns("name", "channel"), fromTable("customers"), leftJoinRule("orders"), onCustomerId()], [{ name: "Ava", channel: "app" }, { name: "Ava", channel: "web" }, { name: "Ben", channel: "store" }, { name: "Chloe", channel: null }, { name: "Dion", channel: null }]),
    ex("Find customers whose joined order amount is missing.", `SELECT c.name FROM customers c LEFT JOIN orders o ON c.customer_id = o.customer_id WHERE o.amount IS NULL;`, [selectColumns("name"), fromTable("customers"), leftJoinRule("orders"), onCustomerId(), whereRule("Filter missing amount with IS NULL", /amount\s+is\s+null/)], [{ name: "Chloe" }, { name: "Dion" }]),
  ],
  Aggregations: [
    ex("Count all orders.", `SELECT COUNT(*) AS order_count FROM orders;`, [aggregateRule("count", "*"), aliasRule("order_count"), fromTable("orders")], [{ order_count: 4 }]),
    ex("Calculate total order amount.", `SELECT SUM(amount) AS total_amount FROM orders;`, [aggregateRule("sum", "amount"), aliasRule("total_amount"), fromTable("orders")], [{ total_amount: 195 }]),
    ex("Calculate average order amount.", `SELECT AVG(amount) AS avg_amount FROM orders;`, [aggregateRule("avg", "amount"), aliasRule("avg_amount"), fromTable("orders")], [{ avg_amount: 48.75 }]),
    ex("Find the smallest order amount.", `SELECT MIN(amount) AS min_amount FROM orders;`, [aggregateRule("min", "amount"), aliasRule("min_amount"), fromTable("orders")], [{ min_amount: 18 }]),
    ex("Find the latest order date.", `SELECT MAX(order_date) AS latest_order_date FROM orders;`, [aggregateRule("max", "order_date"), aliasRule("latest_order_date"), fromTable("orders")], [{ latest_order_date: "2026-01-11" }]),
    ex("Count paid orders.", `SELECT COUNT(*) AS paid_orders FROM orders WHERE status = 'paid';`, [aggregateRule("count", "*"), aliasRule("paid_orders"), fromTable("orders"), whereRule("Filter paid orders", /status\s*=\s*'paid'/)], [{ paid_orders: 3 }]),
    ex("Count unique customer_id values in orders.", `SELECT COUNT(DISTINCT customer_id) AS unique_customers FROM orders;`, [containsRule("Use COUNT(DISTINCT customer_id)", /count\s*\(\s*distinct\s+customer_id\s*\)/), aliasRule("unique_customers"), fromTable("orders")], [{ unique_customers: 3 }]),
    ex("Calculate paid revenue.", `SELECT SUM(amount) AS paid_revenue FROM orders WHERE status = 'paid';`, [aggregateRule("sum", "amount"), aliasRule("paid_revenue"), fromTable("orders"), whereRule("Filter paid orders", /status\s*=\s*'paid'/)], [{ paid_revenue: 120 }]),
    ex("Calculate the average paid order amount.", `SELECT AVG(amount) AS avg_paid_amount FROM orders WHERE status = 'paid';`, [aggregateRule("avg", "amount"), aliasRule("avg_paid_amount"), fromTable("orders"), whereRule("Filter paid orders", /status\s*=\s*'paid'/)], [{ avg_paid_amount: 40 }]),
    ex("Return the minimum and maximum order amount in one row.", `SELECT MIN(amount) AS min_amount, MAX(amount) AS max_amount FROM orders;`, [aggregateRule("min", "amount"), aggregateRule("max", "amount"), aliasRule("min_amount"), aliasRule("max_amount"), fromTable("orders")], [{ min_amount: 18, max_amount: 75 }]),
  ],
  DISTINCT: [
    ex("List unique customer_id values from orders.", `SELECT DISTINCT customer_id FROM orders;`, [distinctRule(), selectColumns("customer_id"), fromTable("orders")], [{ customer_id: 1 }, { customer_id: 2 }, { customer_id: 5 }]),
    ex("List unique order statuses.", `SELECT DISTINCT status FROM orders;`, [distinctRule(), selectColumns("status"), fromTable("orders")], [{ status: "paid" }, { status: "refunded" }]),
    ex("List unique order channels.", `SELECT DISTINCT channel FROM orders;`, [distinctRule(), selectColumns("channel"), fromTable("orders")], [{ channel: "app" }, { channel: "web" }, { channel: "store" }]),
    ex("List unique customer cities.", `SELECT DISTINCT city FROM customers;`, [distinctRule(), selectColumns("city"), fromTable("customers")], customers.map(({ city }) => ({ city }))),
    ex("List unique customer segments.", `SELECT DISTINCT segment FROM customers;`, [distinctRule(), selectColumns("segment"), fromTable("customers")], [{ segment: "Student" }, { segment: "Graduate" }, { segment: "Career switcher" }]),
    ex("Count unique customers who placed orders.", `SELECT COUNT(DISTINCT customer_id) AS unique_customers FROM orders;`, [containsRule("Use COUNT(DISTINCT customer_id)", /count\s*\(\s*distinct\s+customer_id\s*\)/), aliasRule("unique_customers"), fromTable("orders")], [{ unique_customers: 3 }]),
    ex("List unique customer_id and status pairs from orders.", `SELECT DISTINCT customer_id, status FROM orders;`, [distinctRule(), selectColumns("customer_id", "status"), fromTable("orders")], [{ customer_id: 1, status: "paid" }, { customer_id: 2, status: "refunded" }, { customer_id: 5, status: "paid" }]),
    ex("List unique order dates.", `SELECT DISTINCT order_date FROM orders;`, [distinctRule(), selectColumns("order_date"), fromTable("orders")], pickColumns(orders, ["order_date"])),
    ex("List unique customer_id values for paid orders.", `SELECT DISTINCT customer_id FROM orders WHERE status = 'paid';`, [distinctRule(), selectColumns("customer_id"), fromTable("orders"), whereRule("Filter paid orders", /status\s*=\s*'paid'/)], [{ customer_id: 1 }, { customer_id: 5 }]),
    ex("List unique channels used by paid orders.", `SELECT DISTINCT channel FROM orders WHERE status = 'paid';`, [distinctRule(), selectColumns("channel"), fromTable("orders"), whereRule("Filter paid orders", /status\s*=\s*'paid'/)], [{ channel: "app" }, { channel: "web" }]),
  ],
  COALESCE: [
    ex("After a LEFT JOIN, show missing order amounts as 0.", `SELECT c.name, COALESCE(o.amount, 0) AS order_amount FROM customers c LEFT JOIN orders o ON c.customer_id = o.customer_id;`, [selectColumns("name"), coalesceRule("amount", "0"), aliasRule("order_amount"), fromTable("customers"), leftJoinRule("orders"), onCustomerId()], [{ name: "Ava", order_amount: 42 }, { name: "Ava", order_amount: 18 }, { name: "Ben", order_amount: 75 }, { name: "Chloe", order_amount: 0 }, { name: "Dion", order_amount: 0 }]),
    ex("After a LEFT JOIN, show missing order channels as 'no_order'.", `SELECT c.name, COALESCE(o.channel, 'no_order') AS channel_label FROM customers c LEFT JOIN orders o ON c.customer_id = o.customer_id;`, [selectColumns("name"), coalesceRule("channel", "'no_order'"), aliasRule("channel_label"), fromTable("customers"), leftJoinRule("orders"), onCustomerId()], [{ name: "Ava", channel_label: "app" }, { name: "Ava", channel_label: "web" }, { name: "Ben", channel_label: "store" }, { name: "Chloe", channel_label: "no_order" }, { name: "Dion", channel_label: "no_order" }]),
    ex("After a LEFT JOIN, show missing order status as 'no_order'.", `SELECT c.name, COALESCE(o.status, 'no_order') AS order_status FROM customers c LEFT JOIN orders o ON c.customer_id = o.customer_id;`, [selectColumns("name"), coalesceRule("status", "'no_order'"), aliasRule("order_status"), fromTable("customers"), leftJoinRule("orders"), onCustomerId()], [{ name: "Ava", order_status: "paid" }, { name: "Ava", order_status: "paid" }, { name: "Ben", order_status: "refunded" }, { name: "Chloe", order_status: "no_order" }, { name: "Dion", order_status: "no_order" }]),
    ex("Calculate total spend per customer and show no-order customers as 0.", `SELECT c.name, COALESCE(SUM(o.amount), 0) AS total_spend FROM customers c LEFT JOIN orders o ON c.customer_id = o.customer_id GROUP BY c.name;`, [selectColumns("name"), coalesceRule("sum", "0"), aggregateRule("sum", "amount"), aliasRule("total_spend"), fromTable("customers"), leftJoinRule("orders"), onCustomerId(), groupByRule("name")], [{ name: "Ava", total_spend: 60 }, { name: "Ben", total_spend: 75 }, { name: "Chloe", total_spend: 0 }, { name: "Dion", total_spend: 0 }]),
    ex("After a LEFT JOIN, show missing order_id values as 0.", `SELECT c.name, COALESCE(o.order_id, 0) AS order_id FROM customers c LEFT JOIN orders o ON c.customer_id = o.customer_id;`, [selectColumns("name"), coalesceRule("order_id", "0"), aliasRule("order_id"), fromTable("customers"), leftJoinRule("orders"), onCustomerId()], [{ name: "Ava", order_id: 101 }, { name: "Ava", order_id: 102 }, { name: "Ben", order_id: 103 }, { name: "Chloe", order_id: 0 }, { name: "Dion", order_id: 0 }]),
    ex("Return customer names with a city fallback of 'Unknown'.", `SELECT name, COALESCE(city, 'Unknown') AS city_label FROM customers;`, [selectColumns("name"), coalesceRule("city", "'unknown'"), aliasRule("city_label"), fromTable("customers")], customers.map(({ name, city }) => ({ name, city_label: city }))),
    ex("Return orders with a channel fallback of 'unknown'.", `SELECT order_id, COALESCE(channel, 'unknown') AS channel_label FROM orders;`, [selectColumns("order_id"), coalesceRule("channel", "'unknown'"), aliasRule("channel_label"), fromTable("orders")], orders.map(({ order_id, channel }) => ({ order_id, channel_label: channel }))),
    ex("After a LEFT JOIN, show missing amount as 0 only for student customers.", `SELECT c.name, COALESCE(o.amount, 0) AS order_amount FROM customers c LEFT JOIN orders o ON c.customer_id = o.customer_id WHERE c.segment = 'Student';`, [selectColumns("name"), coalesceRule("amount", "0"), aliasRule("order_amount"), fromTable("customers"), leftJoinRule("orders"), onCustomerId(), whereRule("Filter student customers", /segment\s*=\s*'student'/)], [{ name: "Ava", order_amount: 42 }, { name: "Ava", order_amount: 18 }, { name: "Chloe", order_amount: 0 }]),
    ex("Calculate average order amount per customer and show no-order customers as 0.", `SELECT c.name, COALESCE(AVG(o.amount), 0) AS avg_amount FROM customers c LEFT JOIN orders o ON c.customer_id = o.customer_id GROUP BY c.name;`, [selectColumns("name"), coalesceRule("avg", "0"), aggregateRule("avg", "amount"), aliasRule("avg_amount"), fromTable("customers"), leftJoinRule("orders"), onCustomerId(), groupByRule("name")], [{ name: "Ava", avg_amount: 30 }, { name: "Ben", avg_amount: 75 }, { name: "Chloe", avg_amount: 0 }, { name: "Dion", avg_amount: 0 }]),
    ex("Show missing order dates as 'no_order'.", `SELECT c.name, COALESCE(o.order_date, 'no_order') AS order_date_label FROM customers c LEFT JOIN orders o ON c.customer_id = o.customer_id;`, [selectColumns("name"), coalesceRule("order_date", "'no_order'"), aliasRule("order_date_label"), fromTable("customers"), leftJoinRule("orders"), onCustomerId()], [{ name: "Ava", order_date_label: "2026-01-04" }, { name: "Ava", order_date_label: "2026-01-07" }, { name: "Ben", order_date_label: "2026-01-09" }, { name: "Chloe", order_date_label: "no_order" }, { name: "Dion", order_date_label: "no_order" }]),
  ],
  "Query order": [
    ex("Join customers to orders, keep paid orders, group by city, keep revenue >= 40, and sort highest revenue first.", `SELECT c.city, COUNT(*) AS paid_orders, SUM(o.amount) AS revenue FROM customers c JOIN orders o ON c.customer_id = o.customer_id WHERE o.status = 'paid' GROUP BY c.city HAVING SUM(o.amount) >= 40 ORDER BY revenue DESC;`, [selectColumns("city"), aggregateRule("count", "*"), aggregateRule("sum", "amount"), fromTable("customers"), joinRule("orders"), onCustomerId(), whereRule("Filter paid orders", /status\s*=\s*'paid'/), groupByRule("city"), havingRule("Require SUM(amount) >= 40", /sum\s*\(\s*(o\.)?amount\s*\)\s*>=\s*40/), orderByRule("Sort revenue DESC", [/revenue|sum\s*\(/, /desc/])], [{ city: "Sydney", paid_orders: 2, revenue: 60 }], "Build this in logical order: FROM, JOIN, WHERE, GROUP BY, HAVING, SELECT, ORDER BY."),
    ex("Find paid revenue per customer name, keeping only customers with paid revenue above 40.", `SELECT c.name, SUM(o.amount) AS paid_revenue FROM customers c JOIN orders o ON c.customer_id = o.customer_id WHERE o.status = 'paid' GROUP BY c.name HAVING SUM(o.amount) > 40;`, [selectColumns("name"), aggregateRule("sum", "amount"), aliasRule("paid_revenue"), fromTable("customers"), joinRule("orders"), onCustomerId(), whereRule("Filter paid orders", /status\s*=\s*'paid'/), groupByRule("name"), havingRule("Require SUM(amount) > 40", /sum\s*\(\s*(o\.)?amount\s*\)\s*>\s*40/)], [{ name: "Ava", paid_revenue: 60 }]),
    ex("Return the latest paid orders first.", `SELECT order_id, amount, order_date FROM orders WHERE status = 'paid' ORDER BY order_date DESC;`, [selectColumns("order_id", "amount", "order_date"), fromTable("orders"), whereRule("Filter paid orders", /status\s*=\s*'paid'/), orderByRule("Sort order_date DESC", [/order_date/, /desc/])], [{ order_id: 104, amount: 60, order_date: "2026-01-11" }, { order_id: 102, amount: 18, order_date: "2026-01-07" }, { order_id: 101, amount: 42, order_date: "2026-01-04" }]),
    ex("Calculate paid revenue by channel and sort highest revenue first.", `SELECT channel, SUM(amount) AS paid_revenue FROM orders WHERE status = 'paid' GROUP BY channel ORDER BY paid_revenue DESC;`, [selectColumns("channel"), aggregateRule("sum", "amount"), aliasRule("paid_revenue"), fromTable("orders"), whereRule("Filter paid orders", /status\s*=\s*'paid'/), groupByRule("channel"), orderByRule("Sort paid_revenue DESC", [/paid_revenue|sum\s*\(/, /desc/])], [{ channel: "app", paid_revenue: 102 }, { channel: "web", paid_revenue: 18 }]),
    ex("Keep every customer, count their orders, and sort by order_count high to low.", `SELECT c.name, COUNT(o.order_id) AS order_count FROM customers c LEFT JOIN orders o ON c.customer_id = o.customer_id GROUP BY c.name ORDER BY order_count DESC;`, [selectColumns("name"), aggregateRule("count", "order_id"), aliasRule("order_count"), fromTable("customers"), leftJoinRule("orders"), onCustomerId(), groupByRule("name"), orderByRule("Sort order_count DESC", [/order_count|count\s*\(/, /desc/])], [{ name: "Ava", order_count: 2 }, { name: "Ben", order_count: 1 }, { name: "Chloe", order_count: 0 }, { name: "Dion", order_count: 0 }]),
    ex("Join to orders, keep student customers, and sort by newest order_date.", `SELECT c.name, o.order_id, o.order_date FROM customers c JOIN orders o ON c.customer_id = o.customer_id WHERE c.segment = 'Student' ORDER BY o.order_date DESC;`, [selectColumns("name", "order_id", "order_date"), fromTable("customers"), joinRule("orders"), onCustomerId(), whereRule("Filter student customers", /segment\s*=\s*'student'/), orderByRule("Sort order_date DESC", [/order_date/, /desc/])], [{ name: "Ava", order_id: 102, order_date: "2026-01-07" }, { name: "Ava", order_id: 101, order_date: "2026-01-04" }]),
    ex("Group by status, keep statuses with total amount over 100, and sort by total amount descending.", `SELECT status, SUM(amount) AS total_amount FROM orders GROUP BY status HAVING SUM(amount) > 100 ORDER BY total_amount DESC;`, [selectColumns("status"), aggregateRule("sum", "amount"), aliasRule("total_amount"), fromTable("orders"), groupByRule("status"), havingRule("Require SUM(amount) > 100", /sum\s*\(\s*amount\s*\)\s*>\s*100/), orderByRule("Sort total_amount DESC", [/total_amount|sum\s*\(/, /desc/])], [{ status: "paid", total_amount: 120 }]),
    ex("Count customers by city and sort city alphabetically.", `SELECT city, COUNT(*) AS customer_count FROM customers GROUP BY city ORDER BY city ASC;`, [selectColumns("city"), aggregateRule("count", "*"), aliasRule("customer_count"), fromTable("customers"), groupByRule("city"), orderByRule("Sort city ASC", [/city/, /asc/])], [...customers].sort((a, b) => a.city.localeCompare(b.city)).map(({ city }) => ({ city, customer_count: 1 }))),
    ex("Join orders to customer segments, count orders per segment, keep segments with at least two orders.", `SELECT c.segment, COUNT(*) AS order_count FROM customers c JOIN orders o ON c.customer_id = o.customer_id GROUP BY c.segment HAVING COUNT(*) >= 2;`, [selectColumns("segment"), aggregateRule("count", "*"), aliasRule("order_count"), fromTable("customers"), joinRule("orders"), onCustomerId(), groupByRule("segment"), havingRule("Require COUNT(*) >= 2", /count\s*\(\s*\*\s*\)\s*>=\s*2/)], [{ segment: "Student", order_count: 2 }]),
    ex("List unique paid customer_id values and sort them ascending.", `SELECT DISTINCT customer_id FROM orders WHERE status = 'paid' ORDER BY customer_id ASC;`, [distinctRule(), selectColumns("customer_id"), fromTable("orders"), whereRule("Filter paid orders", /status\s*=\s*'paid'/), orderByRule("Sort customer_id ASC", [/customer_id/, /asc/])], [{ customer_id: 1 }, { customer_id: 5 }]),
  ],
};

Object.assign(practiceBank, {
  "Data engineer role": [
    drill(
      "Explain what a data engineer is responsible for in one interview-ready answer.",
      "A data engineer owns the reliable path from raw sources to trusted data products. That includes ingestion, transformation, modelling, data quality checks, orchestration, monitoring, documentation, and working with consumers so the data supports decisions.",
      [textRule("Owns source-to-consumer flow", ["raw", "trusted", "consumers"]), textRule("Mentions core responsibilities", ["ingestion", "transformation", "quality"]), textRule("Mentions operations", ["orchestration", "monitoring"])]
    ),
    drill(
      "A dashboard number is wrong. What areas would you investigate first?",
      "I would trace lineage from the dashboard back to the mart, staging table, raw load, and source. I would check freshness, row counts, duplicate keys, recent code changes, failed tasks, and whether a business rule or join changed.",
      [textRule("Traces lineage", ["lineage", "source"]), textRule("Checks freshness or row counts", [["freshness", "late"], ["row count", "counts"]]), textRule("Considers logic changes", [["business rule", "join", "code"]])]
    ),
    drill(
      "How would you describe a data product?",
      "A data product is a maintained dataset or metric layer with clear ownership, documentation, quality expectations, freshness targets, and known consumers. It should be reliable enough that people can make decisions from it.",
      [textRule("Dataset with users", [["dataset", "metric"], "consumers"]), textRule("Operational expectations", ["ownership", "freshness", "quality"]), textRule("Business purpose", [["decision", "decisions"]])]
    ),
    drill(
      "What makes data engineering different from only doing analysis?",
      "Analysis answers questions from data, while data engineering builds and operates the pipelines, models, tests, and infrastructure that make the data available and trustworthy for many users over time.",
      [textRule("Contrasts analysis and engineering", ["analysis", "engineering"]), textRule("Mentions pipelines or infrastructure", [["pipeline", "pipelines", "infrastructure"]]), textRule("Mentions trust or reliability", [["trustworthy", "reliable", "quality"]])]
    ),
    drill(
      "Give a concise answer for why documentation matters in data engineering.",
      "Documentation matters because consumers need to understand table grain, columns, freshness, owners, and caveats. It reduces misuse and makes handover, debugging, and impact analysis easier.",
      [textRule("Explains consumer understanding", ["consumers", "understand"]), textRule("Mentions table meaning", ["grain", "columns"]), textRule("Mentions maintainability", [["debugging", "handover", "impact"]])]
    ),
  ],
  "Batch vs streaming": [
    drill(
      "When would you choose batch processing over streaming?",
      "I would choose batch when the business can tolerate scheduled freshness, such as hourly or daily reporting. It is simpler to operate, cheaper, easier to backfill, and usually easier to test and replay.",
      [textRule("Mentions freshness tolerance", [["daily", "hourly", "scheduled"], "freshness"]), textRule("Mentions simplicity or cost", [["simpler", "cheap", "cheaper", "cost"]]), textRule("Mentions replay or backfill", [["replay", "backfill"]])]
    ),
    drill(
      "When would streaming be worth the extra complexity?",
      "Streaming is worth it when low latency materially changes the business outcome, such as fraud alerts or operational notifications. I would also consider late events, state management, monitoring, and replay complexity.",
      [textRule("Mentions low latency", [["low latency", "real time", "near real time"]]), textRule("Gives time-sensitive use case", [["fraud", "alert", "notification"]]), textRule("Mentions complexity", [["late", "state", "replay", "monitoring"]])]
    ),
    drill(
      "Explain micro-batch in simple terms.",
      "Micro-batch processes small batches frequently, for example every few minutes. It can provide near-real-time freshness while keeping the operational model closer to batch than fully event-by-event streaming.",
      [textRule("Small frequent batches", ["small", "frequently"]), textRule("Near-real-time freshness", [["near real time", "minutes", "freshness"]]), textRule("Compares to batch or streaming", [["batch", "streaming"]])]
    ),
    drill(
      "What questions would you ask before deciding batch or streaming?",
      "I would ask the required freshness, expected volume, allowed lateness, replay and backfill needs, failure tolerance, cost constraints, and whether the team can operate a streaming system.",
      [textRule("Asks freshness", ["freshness"]), textRule("Asks replay/backfill", [["replay", "backfill"]]), textRule("Asks cost or operation", [["cost", "operate", "team"]])]
    ),
    drill(
      "A stakeholder asks for real-time dashboards. How would you respond?",
      "I would clarify what real-time means and what decision changes with lower latency. If daily or hourly is enough, I would recommend batch or micro-batch first. If minutes or seconds matter, I would consider streaming and explain the cost and complexity.",
      [textRule("Clarifies requirement", [["clarify", "means"], ["real time", "latency"]]), textRule("Recommends simpler option when enough", [["batch", "micro batch"]]), textRule("Mentions cost or complexity", [["cost", "complexity"]])]
    ),
  ],
  "ETL vs ELT": [
    drill(
      "Explain ETL vs ELT clearly.",
      "ETL transforms data before loading it into the warehouse. ELT loads raw data first and then transforms it inside the warehouse. ELT is common because it preserves raw data for audit, debugging, and backfills.",
      [textRule("Defines ETL", ["etl", "before"]), textRule("Defines ELT", ["elt", "raw"]), textRule("Explains benefit", [["audit", "debugging", "backfills"]])]
    ),
    drill(
      "Why is keeping a raw layer useful?",
      "A raw layer preserves the source data with minimal changes. It helps with lineage, debugging, reprocessing, audits, and future transformations when business logic changes.",
      [textRule("Preserves source", ["preserves", "source"]), textRule("Mentions lineage/debugging", [["lineage", "debugging"]]), textRule("Mentions reprocessing or audits", [["reprocessing", "audit", "audits"]])]
    ),
    drill(
      "Describe a sensible warehouse layering approach.",
      "I would use raw for source copies, staging for typed and standardised records, marts for business-ready facts and dimensions, and serving layers for dashboards or downstream products.",
      [textRule("Raw layer", ["raw", "source"]), textRule("Staging layer", ["staging", ["typed", "standardised", "standardized"]]), textRule("Marts or serving", [["marts", "facts", "dimensions"], ["dashboards", "serving"]])]
    ),
    drill(
      "When might ETL be preferable to ELT?",
      "ETL can be preferable when data must be filtered, masked, enriched, or reduced before it enters storage, such as privacy constraints, limited warehouse capacity, or a source system requiring pre-processing.",
      [textRule("Pre-load transformation", [["before", "pre"]]), textRule("Mentions security or privacy", [["privacy", "masked", "security"]]), textRule("Mentions storage/capacity or source constraint", [["capacity", "storage", "source"]])]
    ),
    drill(
      "What is lineage and why does it matter?",
      "Lineage shows how a dataset was produced from upstream sources and transformations. It matters because it helps debugging, impact analysis, audits, and trusting metrics.",
      [textRule("Defines lineage", [["upstream", "sources"], "transformations"]), textRule("Debugging or impact", [["debugging", "impact"]]), textRule("Trust or audit", [["trust", "audit", "audits"]])]
    ),
  ],
  "Modelling and storage": [
    drill(
      "Explain table grain using the orders example.",
      "Grain is what one row represents. In an orders fact table the grain could be one row per order_id, with measures like amount and keys like customer_id and order_date.",
      [textRule("Defines grain", [["one row", "represents"]]), textRule("Uses order example", [["order_id", "order"]]), textRule("Mentions measures or keys", [["amount", "measure"], ["customer_id", "key"]])]
    ),
    drill(
      "What is the difference between a fact and a dimension table?",
      "A fact table stores measurable events such as orders, clicks, or payments. A dimension table stores descriptive attributes such as customer city, segment, product category, or signup date.",
      [textRule("Fact has events/measures", [["fact", "events"], ["measure", "measurable"]]), textRule("Dimension has attributes", [["dimension", "attributes"]]), textRule("Gives examples", [["orders", "customer", "city", "segment"]])]
    ),
    drill(
      "Why might you partition an orders table by order_date?",
      "Partitioning by order_date lets the warehouse scan only relevant date partitions for time-based queries. That can reduce cost and improve performance, especially for large historical tables.",
      [textRule("Date-based pruning", [["order_date", "date"], ["scan", "partitions"]]), textRule("Mentions cost or performance", [["cost", "performance"]]), textRule("Mentions large/historical data", [["large", "historical"]])]
    ),
    drill(
      "Why are columnar file formats useful for analytics?",
      "Columnar formats such as Parquet store data by column, so analytical queries can scan only needed columns. They also compress well, which can reduce storage and query cost.",
      [textRule("Mentions columnar/Parquet", [["columnar", "parquet"]]), textRule("Scans needed columns", [["needed columns", "only needed", "scan"]]), textRule("Compression or cost", [["compress", "compression", "cost"]])]
    ),
    drill(
      "What would you check before joining two large tables?",
      "I would check the join keys, uniqueness, cardinality, expected row counts, null rates, and whether the join could create many-to-many row multiplication.",
      [textRule("Join keys", [["join key", "keys"]]), textRule("Cardinality/uniqueness", [["cardinality", "unique", "uniqueness"]]), textRule("Row multiplication", [["many to many", "multiplication", "row counts"]])]
    ),
  ],
  "Pipeline architecture": [
    drill(
      "Design a simple daily orders pipeline.",
      "I would extract orders daily, land raw records with load metadata, validate schema and row counts, transform into staging, build marts such as revenue by customer, run quality checks, orchestrate dependencies, monitor freshness, and publish to dashboards.",
      [textRule("Source to raw", [["extract", "raw"]]), textRule("Validation and transforms", [["validate", "schema"], ["transform", "staging"]]), textRule("Monitor and publish", [["monitor", "freshness"], ["publish", "dashboard"]])]
    ),
    drill(
      "What metadata would you add to raw ingested records?",
      "I would add ingestion timestamp, source file or source system, batch/run id, partition date, and possibly checksum or record version so the load is traceable and easier to debug.",
      [textRule("Ingestion timestamp", [["timestamp", "ingestion"]]), textRule("Run/source metadata", [["source", "run id", "batch"]]), textRule("Trace/debug purpose", [["trace", "debug"]])]
    ),
    drill(
      "What does it mean for a pipeline to be reliable?",
      "A reliable pipeline runs on schedule, produces correct and fresh outputs, handles retries safely, alerts when it fails, is idempotent for reruns, and has documented ownership.",
      [textRule("Fresh/correct outputs", [["fresh", "correct"]]), textRule("Retries/alerts", [["retry", "retries"], ["alert", "alerts"]]), textRule("Idempotent/ownership", [["idempotent", "ownership", "owner"]])]
    ),
    drill(
      "How would you avoid publishing bad data downstream?",
      "I would put validation gates before publishing. If schema, freshness, uniqueness, or reconciliation checks fail, the pipeline should stop, quarantine or keep the previous good output, and alert the owner.",
      [textRule("Validation gates", [["validation", "checks", "gates"]]), textRule("Stop/quarantine", [["stop", "quarantine", "previous"]]), textRule("Alert owner", [["alert", "owner"]])]
    ),
    drill(
      "What should you clarify before designing a pipeline?",
      "I would clarify the source system, data volume, freshness SLA, consumers, schema stability, quality requirements, privacy constraints, backfill needs, and failure tolerance.",
      [textRule("Source/volume", [["source", "volume"]]), textRule("Freshness/consumers", [["freshness", "sla"], "consumers"]), textRule("Quality/backfill/failure", [["quality", "backfill", "failure"]])]
    ),
  ],
  Orchestration: [
    drill(
      "Explain orchestration in data pipelines.",
      "Orchestration schedules and coordinates pipeline tasks. It manages dependencies, retries, parameters, backfills, alerts, and ensures downstream tasks only run after required upstream tasks succeed.",
      [textRule("Schedules/co-ordinates tasks", [["schedule", "coordinates", "tasks"]]), textRule("Dependencies/retries", [["dependencies", "retries"]]), textRule("Downstream after upstream", [["downstream", "upstream"]])]
    ),
    drill(
      "What is a DAG?",
      "A DAG is a directed acyclic graph of tasks. In a pipeline it shows task order and dependencies, for example extract before validate, validate before transform, and transform before publish.",
      [textRule("Directed acyclic graph", [["directed", "acyclic", "graph"]]), textRule("Task dependencies", [["tasks", "dependencies"]]), textRule("Pipeline order example", [["extract", "validate", "transform"]])]
    ),
    drill(
      "Why does idempotency matter for scheduled jobs?",
      "Idempotency matters because jobs often need reruns after failures or backfills. A rerun should produce the same correct output without duplicating records or corrupting existing data.",
      [textRule("Reruns/backfills", [["rerun", "reruns", "backfills"]]), textRule("Same output", [["same", "correct output"]]), textRule("No duplicates/corruption", [["duplicate", "duplicating"], ["corrupt", "corrupting"]])]
    ),
    drill(
      "How should a pipeline handle a transient API failure?",
      "For a transient API failure I would use bounded retries with backoff. If retries continue to fail, the task should fail clearly, alert the owner, and avoid publishing incomplete downstream data.",
      [textRule("Retries/backoff", [["retry", "retries"], "backoff"]), textRule("Fail and alert", [["fail", "alert"]]), textRule("Avoid incomplete publishing", [["incomplete", "publishing", "downstream"]])]
    ),
    drill(
      "Why should validation happen before publishing?",
      "Validation should happen before publishing because consumers should only see data that passes required checks. If checks fail, the pipeline can stop, alert, and keep the previous trusted dataset available.",
      [textRule("Consumers see trusted data", ["consumers", ["trusted", "passes"]]), textRule("Checks before publish", [["validation", "checks"], "publishing"]), textRule("Stop/alert/previous", [["stop", "alert", "previous"]])]
    ),
  ],
  "Data quality": [
    drill(
      "List useful checks for an orders dataset.",
      "Useful checks include order_id uniqueness, customer_id not null, amount non-negative, status in accepted values, order_date freshness, row count anomalies, and customer_id referential integrity against customers.",
      [textRule("Uniqueness/null", [["unique", "uniqueness"], ["not null", "null"]]), textRule("Range/accepted values", [["non negative", "amount"], ["accepted", "status"]]), textRule("Freshness/referential integrity", [["freshness", "referential"]])]
    ),
    drill(
      "What is a freshness check?",
      "A freshness check verifies that the latest expected data has arrived by a required time or SLA. For example, today's orders partition should be loaded before the dashboard refresh.",
      [textRule("Latest data arrived", [["latest", "arrived"]]), textRule("Required time/SLA", [["required time", "sla", "before"]]), textRule("Example partition/dashboard", [["partition", "dashboard"]])]
    ),
    drill(
      "What is referential integrity in this app's customers/orders example?",
      "Referential integrity means foreign keys in orders, such as customer_id, should match valid customer_id values in customers when the business expects every order to belong to a known customer.",
      [textRule("Foreign key", [["foreign key", "customer_id"]]), textRule("Matches parent table", [["match", "valid"], "customers"]), textRule("Business expectation", [["expects", "known customer", "belong"]])]
    ),
    drill(
      "How would you handle a quality check failure?",
      "I would classify severity, stop publishing if the issue affects trust, alert the owner with context, inspect source and recent changes, and either fix and rerun or quarantine the bad data.",
      [textRule("Severity/trust", [["severity", "trust"]]), textRule("Stop/alert", [["stop", "publishing"], "alert"]), textRule("Fix/rerun/quarantine", [["fix", "rerun", "quarantine"]])]
    ),
    drill(
      "Why are row count checks useful but not sufficient?",
      "Row count checks catch missing or unexpectedly large loads, but they do not prove the data is correct. You still need schema, uniqueness, null, value range, reconciliation, and business-rule checks.",
      [textRule("Catches missing/large loads", [["missing", "large", "unexpected"]]), textRule("Not proof of correctness", [["not prove", "correct"]]), textRule("Mentions other checks", [["schema", "uniqueness", "null", "reconciliation"]])]
    ),
  ],
  "Monitoring and backfills": [
    drill(
      "What would you monitor for a daily pipeline?",
      "I would monitor job success, freshness, row counts, schema changes, data quality failures, runtime, cost, and alert volume. I would also track whether downstream datasets were published.",
      [textRule("Job/freshness signals", [["job", "success"], "freshness"]), textRule("Quality/row counts", [["row counts", "quality"]]), textRule("Runtime/cost/publish", [["runtime", "cost", "published"]])]
    ),
    drill(
      "What should an actionable alert include?",
      "An actionable alert should include the dataset, failed task, severity, run time, error message, owner, impact, and a link to logs or the run so someone can triage quickly.",
      [textRule("Dataset/task/severity", [["dataset", "task"], "severity"]), textRule("Owner/impact", [["owner", "impact"]]), textRule("Logs/run link", [["logs", "run", "link"]])]
    ),
    drill(
      "Describe a safe backfill process.",
      "A safe backfill identifies the affected date range, reruns partition-scoped data, validates row counts and metrics, avoids duplicate records through idempotent writes, then publishes or swaps outputs and informs consumers.",
      [textRule("Affected range/partitions", [["date range", "partition"]]), textRule("Validates outputs", [["validates", "row counts", "metrics"]]), textRule("Idempotent/no duplicates", [["idempotent", "duplicate"]])]
    ),
    drill(
      "When might you need to backfill data?",
      "You might need a backfill after a bug fix, changed business logic, late source data, a missed pipeline run, schema correction, or a source system repair.",
      [textRule("Bug or logic change", [["bug", "business logic"]]), textRule("Late/missed data", [["late", "missed"]]), textRule("Source/schema repair", [["schema", "source", "repair"]])]
    ),
    drill(
      "How would you communicate a backfill to stakeholders?",
      "I would explain the affected datasets and dates, why the backfill is needed, expected metric impact, timing, validation plan, and when consumers can trust the refreshed outputs.",
      [textRule("Affected datasets/dates", [["datasets", "dates"]]), textRule("Why and impact", [["why", "impact"]]), textRule("Validation and trust", [["validation", "trust"]])]
    ),
  ],
  "Python transformations": [
    drill(
      "Explain how you would aggregate revenue by customer in Python.",
      "I would iterate through order records, filter to paid orders, use customer_id as the dictionary key, initialise missing keys with defaultdict, and add amount to each customer's running total.",
      [textRule("Iterates records", [["iterate", "records"]]), textRule("Filters paid", [["paid", "filter"]]), textRule("Dictionary/defaultdict aggregation", [["dictionary", "defaultdict"], ["amount", "total"]])]
    ),
    drill(
      "What edge cases would you handle in a Python data manipulation task?",
      "I would handle empty input, missing keys, null values, invalid numeric types, duplicate records, unexpected status values, and malformed dates.",
      [textRule("Empty/missing/null", [["empty", "missing", "null"]]), textRule("Invalid types", [["invalid", "numeric", "types"]]), textRule("Duplicates/unexpected values", [["duplicate", "unexpected"]])]
    ),
    drill(
      "When would you use pandas instead of plain Python dictionaries?",
      "I would use pandas when the data fits in memory and I need tabular operations such as groupby, joins, filtering, date parsing, or quick exploration. For very large data I would consider SQL or distributed processing.",
      [textRule("Fits in memory", [["fits", "memory"]]), textRule("Tabular operations", [["groupby", "joins", "filtering"]]), textRule("Large data alternative", [["large", "sql", "distributed"]])]
    ),
    drill(
      "Explain time complexity for grouping n records by key.",
      "Grouping n records with a dictionary is usually O(n) time because each record is processed once and dictionary updates are average O(1). Space is O(k), where k is the number of unique keys.",
      [textRule("O(n) time", [["o n", "processed once"]]), textRule("Dictionary O(1)", [["dictionary", "o 1"]]), textRule("O(k) space", [["space", "unique keys"]])]
    ),
    drill(
      "How would you make a Python transformation easier to test?",
      "I would put transformation logic in a pure function that accepts input records and returns output records, then test it with small fixtures covering normal cases, missing values, duplicates, and empty input.",
      [textRule("Pure function", [["pure function", "function"]]), textRule("Input/output records", [["input", "output", "records"]]), textRule("Small fixtures/edge cases", [["fixtures", "missing", "duplicates", "empty"]])]
    ),
  ],
  "Testing transformations": [
    drill(
      "Give an example unit test for revenue logic.",
      "I would create a tiny input with one paid order and one refunded order, then assert that paid_revenue only includes the paid amount. This catches accidentally including refunded orders.",
      [textRule("Tiny input", [["tiny", "input"]]), textRule("Paid vs refunded", [["paid", "refunded"]]), textRule("Assert expected revenue", [["assert", "paid_revenue", "amount"]])]
    ),
    drill(
      "What is the difference between unit tests and data quality tests?",
      "Unit tests check transformation code on controlled inputs before deployment. Data quality tests check real production data for expectations like freshness, uniqueness, nulls, accepted values, and row counts.",
      [textRule("Unit tests controlled inputs", [["unit", "controlled"]]), textRule("Production data quality", [["production", "quality"]]), textRule("Examples", [["freshness", "uniqueness", "null", "row counts"]])]
    ),
    drill(
      "What regression test would you add after fixing a bug?",
      "I would add a test that reproduces the bug with a small input and asserts the corrected expected output, so the same bug fails the test if it returns later.",
      [textRule("Reproduces bug", [["reproduce", "bug"]]), textRule("Expected output assertion", [["assert", "expected"]]), textRule("Prevents return", [["returns", "regression", "later"]])]
    ),
    drill(
      "Why test empty input?",
      "Empty input is common during new launches, filters, outages, or date ranges with no activity. The transform should return a sensible empty output rather than crash or publish misleading data.",
      [textRule("Empty input can happen", [["empty", "input"]]), textRule("No crash", [["crash", "sensible"]]), textRule("Avoid misleading data", [["misleading", "publish"]])]
    ),
    drill(
      "How would you test a join transformation?",
      "I would use small customer and order fixtures with matching keys, missing keys, and duplicate keys. Then I would assert row counts, null handling for left joins, and expected joined values.",
      [textRule("Small fixtures", [["fixtures", "small"]]), textRule("Missing/duplicate keys", [["missing", "duplicate", "keys"]]), textRule("Assert row counts/nulls", [["row counts", "null", "joined"]])]
    ),
  ],
  "Project storytelling": [
    drill(
      "Structure a project answer for a data engineering interview.",
      "I would use situation, task, action, result. I would briefly explain the problem, my responsibility, the data sources and architecture, key tradeoffs, testing or quality checks, and the outcome or lesson.",
      [textRule("Uses STAR", [["situation", "task", "action", "result"]]), textRule("Technical details", [["data sources", "architecture"]]), textRule("Outcome/lesson", [["outcome", "lesson"]])]
    ),
    drill(
      "What technical details should you include when explaining a project?",
      "I would include input data shape, pipeline flow, tools used, table grain or schema, transformations, tests, monitoring, failure handling, tradeoffs, and what I would improve.",
      [textRule("Data shape/pipeline", [["data shape", "pipeline"]]), textRule("Schema/transforms/tests", [["schema", "transformations", "tests"]]), textRule("Monitoring/tradeoffs/improvement", [["monitoring", "tradeoffs", "improve"]])]
    ),
    drill(
      "How do you avoid sounding vague when describing project impact?",
      "I would use specific outcomes such as reduced manual work, faster reporting, cleaner data, fewer errors, improved freshness, or a metric if available. I would avoid claiming impact I cannot support.",
      [textRule("Specific outcomes", [["reduced", "faster", "fewer", "improved"]]), textRule("Mentions data/reporting", [["reporting", "data", "freshness"]]), textRule("Avoid unsupported claims", [["support", "cannot", "claim"]])]
    ),
    drill(
      "How would you answer if asked what you would improve in your project?",
      "I would mention a concrete improvement such as better tests, monitoring, documentation, modular transforms, performance optimisation, or clearer data contracts, and explain why it would reduce risk or improve maintainability.",
      [textRule("Concrete improvement", [["tests", "monitoring", "documentation", "modular"]]), textRule("Explains why", [["why", "reduce risk", "maintainability"]]), textRule("Avoids perfection claim", [["improve", "better"]])]
    ),
    drill(
      "How can this app itself be explained to interviewers?",
      "I can explain that I built it as a structured prep tool covering SQL, data engineering fundamentals, pipeline reliability, Python transformations, and communication. It shows I understand both query mechanics and the broader responsibilities of a data engineer.",
      [textRule("Structured prep tool", [["structured", "prep", "tool"]]), textRule("Covers multiple areas", [["sql", "fundamentals", "pipeline", "python"]]), textRule("Broader DE responsibilities", [["responsibilities", "data engineer"]])]
    ),
  ],
  "Tradeoff answers": [
    drill(
      "Answer: should we use batch or streaming?",
      "I would start with freshness requirements. If the business can wait for hourly or daily updates, I would choose batch because it is simpler, cheaper, and easier to backfill. If seconds or minutes matter, I would consider streaming and call out operational complexity.",
      [textRule("Starts with freshness", ["freshness"]), textRule("Batch tradeoff", [["batch", "simpler", "cheaper"]]), textRule("Streaming tradeoff", [["streaming", "complexity"]])]
    ),
    drill(
      "Answer: should we denormalise a table?",
      "I would denormalise when it simplifies common analytical queries and improves performance, but I would consider storage cost, duplicated logic, update complexity, and whether the denormalised table has clear ownership and tests.",
      [textRule("Query/performance benefit", [["queries", "performance"]]), textRule("Cost/duplication risk", [["cost", "duplicated", "duplication"]]), textRule("Ownership/tests", [["ownership", "tests"]])]
    ),
    drill(
      "Answer: should we fail a pipeline on a quality warning?",
      "It depends on severity and consumer impact. If the issue could make trusted metrics wrong, I would fail or quarantine and alert. If it is low severity, I might publish with a warning while tracking and fixing it.",
      [textRule("Severity/impact", [["severity", "impact"]]), textRule("Fail/quarantine/alert", [["fail", "quarantine", "alert"]]), textRule("Low severity warning", [["low", "warning"]])]
    ),
    drill(
      "Answer: SQL warehouse or Python job for a transformation?",
      "If the transformation is relational and runs well in the warehouse, I would prefer SQL for transparency and scalability. If it needs complex procedural logic, libraries, or APIs, Python may fit better. I would also consider team skills and operations.",
      [textRule("SQL for relational/warehouse", [["sql", "warehouse", "relational"]]), textRule("Python for procedural/libraries/APIs", [["python", "libraries", "apis"]]), textRule("Team/operations", [["team", "operations"]])]
    ),
    drill(
      "Answer: how do you make a recommendation under uncertainty?",
      "I would state assumptions, compare options using criteria like freshness, cost, reliability, complexity, and risk, recommend the simplest option that meets requirements, and explain what evidence would make me change the decision.",
      [textRule("States assumptions", ["assumptions"]), textRule("Compares criteria", [["freshness", "cost", "reliability", "complexity"]]), textRule("Recommendation and evidence", [["recommend", "evidence", "change"]])]
    ),
  ],
});

let activeTopic = 0;
let activeTable = "customers";
let activeJoin = "inner";
let practiceIndex = 0;
let typedSql = "";
let checked = false;
let solved = false;
let revealedSolution = false;
let completedSet = false;
let attempts = 0;
let scoredCurrent = false;
let lastReport = null;
let showFeedbackDetails = false;
let score = 0;

const els = {
  mainContent: document.getElementById("mainContent"),
  topicList: document.getElementById("topicList"),
  topicCount: document.getElementById("topicCount"),
  progressBar: document.getElementById("progressBar"),
  lessonKind: document.getElementById("lessonKind"),
  lessonStep: document.getElementById("lessonStep"),
  topicTitle: document.getElementById("topicTitle"),
  topicSummary: document.getElementById("topicSummary"),
  plainEnglish: document.getElementById("plainEnglish"),
  conceptCards: document.getElementById("conceptCards"),
  datasetHeading: document.getElementById("datasetHeading"),
  tableTabs: document.getElementById("tableTabs"),
  datasetNote: document.getElementById("datasetNote"),
  tableSummary: document.getElementById("tableSummary"),
  sourceTable: document.getElementById("sourceTable"),
  exampleHeading: document.getElementById("exampleHeading"),
  artifactEyebrow: document.getElementById("artifactEyebrow"),
  resultEyebrow: document.getElementById("resultEyebrow"),
  queryCaption: document.getElementById("queryCaption"),
  copyBtn: document.getElementById("copyBtn"),
  queryText: document.getElementById("queryText"),
  resultMeta: document.getElementById("resultMeta"),
  resultTable: document.getElementById("resultTable"),
  executionSteps: document.getElementById("executionSteps"),
  transformVisual: document.getElementById("transformVisual"),
  joinLab: document.getElementById("joinLab"),
  joinControls: document.getElementById("joinControls"),
  customersTable: document.getElementById("customersTable"),
  ordersTable: document.getElementById("ordersTable"),
  joinNote: document.getElementById("joinNote"),
  joinResultMeta: document.getElementById("joinResultMeta"),
  joinResultTable: document.getElementById("joinResultTable"),
  practiceStepNumber: document.getElementById("practiceStepNumber"),
  practiceHeading: document.getElementById("practiceHeading"),
  practiceDifficulty: document.getElementById("practiceDifficulty"),
  practiceProgress: document.getElementById("practiceProgress"),
  scorePill: document.getElementById("scorePill"),
  practiceMeter: document.getElementById("practiceMeter"),
  practicePrompt: document.getElementById("practicePrompt"),
  practiceHint: document.getElementById("practiceHint"),
  editorLabel: document.getElementById("editorLabel"),
  sqlAnswer: document.getElementById("sqlAnswer"),
  attemptMeta: document.getElementById("attemptMeta"),
  checkQuery: document.getElementById("checkQuery"),
  showSolution: document.getElementById("showSolution"),
  feedbackPanel: document.querySelector(".feedback-panel"),
  feedbackTitle: document.getElementById("feedbackTitle"),
  quizStatus: document.getElementById("quizStatus"),
  checkList: document.getElementById("checkList"),
  solutionBox: document.getElementById("solutionBox"),
  practiceResultMeta: document.getElementById("practiceResultMeta"),
  practiceResultTable: document.getElementById("practiceResultTable"),
  practiceFeedback: document.getElementById("practiceFeedback"),
  restartPractice: document.getElementById("restartPractice"),
  nextQuestion: document.getElementById("nextQuestion"),
  prevTopic: document.getElementById("prevTopic"),
  nextTopic: document.getElementById("nextTopic"),
  jumpExample: document.getElementById("jumpExample"),
  jumpPractice: document.getElementById("jumpPractice"),
};

function ex(prompt, solution, rules, result, hint = "Write the query in stages, then run the checker.", difficulty = "SQL lab") {
  return { prompt, solution, rules, result, hint, difficulty };
}

function drill(prompt, solution, rules, hint = "Answer like you would in the interview: state the decision, explain why, and mention tradeoffs.", difficulty = "Scenario drill") {
  return ex(
    prompt,
    solution,
    rules,
    rules.map((rule) => ({ check: rule.label, target: "Include this idea in your answer" })),
    hint,
    difficulty
  );
}

function escapeRegExp(value) {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function normalizeSql(value) {
  return String(value)
    .toLowerCase()
    .replace(/--.*$/gm, " ")
    .replace(/\/\*[\s\S]*?\*\//g, " ")
    .replace(/[`"]/g, "")
    .replace(/;/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function normalizeText(value) {
  return String(value)
    .toLowerCase()
    .replace(/[^a-z0-9_]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function clausePart(sql, start, endPattern) {
  const startPattern = new RegExp(`\\b${start.replace(/\s+/g, "\\s+")}\\b`);
  const match = startPattern.exec(sql);
  if (!match) return "";

  const rest = sql.slice(match.index + match[0].length).trim();
  const end = rest.search(endPattern);
  return (end === -1 ? rest : rest.slice(0, end)).trim();
}

function selectPart(sql) {
  const match = /\bselect\b\s+(.+?)\s+\bfrom\b/.exec(sql);
  return match ? match[1] : "";
}

function wherePart(sql) {
  return clausePart(sql, "where", /\b(group\s+by|having|order\s+by|limit)\b/);
}

function groupPart(sql) {
  return clausePart(sql, "group by", /\b(having|order\s+by|limit)\b/);
}

function havingPart(sql) {
  return clausePart(sql, "having", /\b(order\s+by|limit)\b/);
}

function orderPart(sql) {
  return clausePart(sql, "order by", /\blimit\b/);
}

function matchesAll(text, patterns) {
  const patternList = Array.isArray(patterns) ? patterns : [patterns];
  return patternList.every((pattern) => pattern.test(text));
}

function tokenPattern(token) {
  return new RegExp(`(^|[^a-z0-9_])(?:[a-z][a-z0-9_]*\\.)?${escapeRegExp(token)}([^a-z0-9_]|$)`);
}

function selectColumns(...columns) {
  return {
    label: `Select ${columns.join(", ")}`,
    test: (sql) => columns.every((column) => tokenPattern(column).test(selectPart(sql))),
    message: `Your SELECT clause should include ${columns.join(", ")}.`,
  };
}

function noSelectStar() {
  return {
    label: "Avoid SELECT *",
    test: (sql) => !/(^|,\s*)\*/.test(selectPart(sql)),
    message: "Select the specific columns the prompt asks for.",
  };
}

function containsRule(label, patterns, message = "Add the required SQL expression.") {
  return {
    label,
    test: (sql) => matchesAll(sql, patterns),
    message,
  };
}

function fromTable(tableName) {
  return {
    label: `Read from ${tableName}`,
    test: (sql) => new RegExp(`\\bfrom\\s+${escapeRegExp(tableName)}\\b`).test(sql),
    message: `Use FROM ${tableName}.`,
  };
}

function whereRule(label, patterns) {
  return {
    label,
    test: (sql) => matchesAll(wherePart(sql), patterns),
    message: "Add the required row-level filter in WHERE.",
  };
}

function groupByRule(...columns) {
  return {
    label: `Group by ${columns.join(", ")}`,
    test: (sql) => columns.every((column) => tokenPattern(column).test(groupPart(sql))),
    message: `GROUP BY should include ${columns.join(", ")}.`,
  };
}

function havingRule(label, patterns) {
  return {
    label,
    test: (sql) => matchesAll(havingPart(sql), patterns),
    message: "Use HAVING for the aggregate filter.",
  };
}

function orderByRule(label, patterns) {
  return {
    label,
    test: (sql) => matchesAll(orderPart(sql), patterns),
    message: "Add the requested ORDER BY expression.",
  };
}

function limitRule(limit) {
  return {
    label: `Limit to ${limit}`,
    test: (sql) => new RegExp(`\\blimit\\s+${limit}\\b`).test(sql),
    message: `Add LIMIT ${limit}.`,
  };
}

function joinRule(tableName) {
  return {
    label: `Inner join ${tableName}`,
    test: (sql) =>
      new RegExp(`\\b(?:inner\\s+)?join\\s+${escapeRegExp(tableName)}\\b`).test(sql) &&
      !new RegExp(`\\b(left|right|full)\\s+(outer\\s+)?join\\s+${escapeRegExp(tableName)}\\b`).test(sql),
    message: `Use JOIN ${tableName} for matching rows only.`,
  };
}

function leftJoinRule(tableName) {
  return {
    label: `Left join ${tableName}`,
    test: (sql) => new RegExp(`\\bleft\\s+(outer\\s+)?join\\s+${escapeRegExp(tableName)}\\b`).test(sql),
    message: `Use LEFT JOIN ${tableName} so the left table stays complete.`,
  };
}

function onCustomerId() {
  return {
    label: "Match on customer_id",
    test: (sql) => {
      const onClause = clausePart(sql, "on", /\b(where|group\s+by|having|order\s+by|limit)\b/);
      return (onClause.match(/customer_id/g) || []).length >= 2 && /=/.test(onClause);
    },
    message: "Join with ON c.customer_id = o.customer_id.",
  };
}

function aggregateRule(fnName, column) {
  const escapedColumn = column === "*" ? "\\*" : `(?:[a-z][a-z0-9_]*\\.)?${escapeRegExp(column)}`;
  return {
    label: `${fnName.toUpperCase()}(${column})`,
    test: (sql) => new RegExp(`\\b${fnName}\\s*\\(\\s*${escapedColumn}\\s*\\)`).test(sql),
    message: `Use ${fnName.toUpperCase()}(${column}) in the SELECT clause.`,
  };
}

function aliasRule(alias) {
  return {
    label: `Alias as ${alias}`,
    test: (sql) => new RegExp(`\\bas\\s+${escapeRegExp(alias)}\\b|\\b${escapeRegExp(alias)}\\b`).test(selectPart(sql)),
    message: `Alias the expression as ${alias}.`,
  };
}

function distinctRule() {
  return {
    label: "Use DISTINCT",
    test: (sql) => /\bselect\s+distinct\b|\bcount\s*\(\s*distinct\b/.test(sql),
    message: "Use DISTINCT for unique result rows or COUNT(DISTINCT ...).",
  };
}

function coalesceRule(...tokens) {
  return {
    label: "Use COALESCE",
    test: (sql) => /\bcoalesce\s*\(/.test(sql) && tokens.every((token) => sql.includes(normalizeSql(token))),
    message: "Use COALESCE with the requested fallback value.",
  };
}

function textRule(label, groups, message = "Add this point to make the answer interview-ready.") {
  const requiredGroups = Array.isArray(groups) ? groups : [groups];

  return {
    label,
    test: (text) =>
      requiredGroups.every((group) => {
        const alternatives = Array.isArray(group) ? group : [group];
        return alternatives.some((term) => text.includes(normalizeText(term)));
      }),
    message,
  };
}

function validateAnswer(input, rules, mode = "sql") {
  const answer = mode === "sql" ? normalizeSql(input) : normalizeText(input);
  const results = rules.map((rule) => {
    let passed = false;
    try {
      passed = Boolean(answer && rule.test(answer));
    } catch {
      passed = false;
    }
    return { label: rule.label, message: rule.message, passed };
  });

  return {
    passed: results.every((result) => result.passed),
    results,
  };
}

function validateSql(input, rules) {
  return validateAnswer(input, rules, "sql");
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function rowLabel(rows) {
  return `${rows.length} ${rows.length === 1 ? "row" : "rows"}`;
}

function resetPractice() {
  practiceIndex = 0;
  score = 0;
  completedSet = false;
  resetPracticeQuestion();
}

function resetPracticeQuestion() {
  typedSql = "";
  checked = false;
  solved = false;
  revealedSolution = false;
  attempts = 0;
  scoredCurrent = false;
  lastReport = null;
  showFeedbackDetails = false;
}

function currentTopic() {
  return topics[activeTopic];
}

function currentQuestions() {
  return practiceBank[currentTopic().title];
}

function formatCell(value) {
  return value === null ? '<span class="null-chip">NULL</span>' : escapeHtml(value);
}

function highlightSql(sql) {
  return escapeHtml(sql)
    .replace(/\b(FULL OUTER JOIN|LEFT JOIN|INNER JOIN|ORDER BY|GROUP BY|SELECT|FROM|WHERE|AND|OR|HAVING|JOIN|ON|AS|DISTINCT|DESC|ASC|LIMIT)\b/g, '<span class="sql-keyword">$1</span>')
    .replace(/\b(COUNT|SUM|AVG|MIN|MAX|COALESCE)\b/g, '<span class="sql-fn">$1</span>')
    .replace(/\b(\d+)\b/g, '<span class="sql-number">$1</span>');
}

function splitTopLevelCommas(value) {
  const parts = [];
  let current = "";
  let depth = 0;
  let quote = "";

  for (const char of value) {
    if (quote) {
      current += char;
      if (char === quote) quote = "";
      continue;
    }

    if (char === "'" || char === '"') {
      quote = char;
      current += char;
      continue;
    }

    if (char === "(") depth += 1;
    if (char === ")") depth = Math.max(0, depth - 1);

    if (char === "," && depth === 0) {
      parts.push(current.trim());
      current = "";
      continue;
    }

    current += char;
  }

  if (current.trim()) parts.push(current.trim());
  return parts;
}

function formatSqlForDisplay(sql) {
  const compact = String(sql).replace(/\s+/g, " ").trim().replace(/;$/, "");
  const match = /^select\s+(.+?)\s+from\s+(.+)$/i.exec(compact);

  if (!match) return `${compact};`;

  let selectBody = match[1].trim();
  let selectLabel = "SELECT";
  if (/^distinct\s+/i.test(selectBody)) {
    selectLabel = "SELECT DISTINCT";
    selectBody = selectBody.replace(/^distinct\s+/i, "");
  }

  const selectedColumns = splitTopLevelCommas(selectBody).map((column) => `  ${column}`).join(",\n");
  let formatted = `${selectLabel}\n${selectedColumns}\nFROM ${match[2].trim()}`;

  formatted = formatted
    .replace(/\s+(FULL OUTER JOIN|LEFT JOIN|INNER JOIN|JOIN|WHERE|GROUP BY|HAVING|ORDER BY|LIMIT)\s+/gi, (_, keyword) => `\n${keyword.toUpperCase()} `)
    .replace(/\s+ON\s+/gi, "\n  ON ")
    .replace(/\s+AND\s+/gi, "\n  AND ");

  return `${formatted};`;
}

function renderTable(target, rows, activeColumns = [], rowClass = () => "") {
  if (!rows.length) {
    target.innerHTML = "<tbody><tr><td>No rows</td></tr></tbody>";
    return;
  }

  const columns = Object.keys(rows[0]);
  const head = columns
    .map((column) => `<th class="${activeColumns.includes(column) ? "active-column" : ""}">${escapeHtml(column)}</th>`)
    .join("");
  const body = rows
    .map((row) => {
      const cells = columns
        .map((column) => `<td class="${activeColumns.includes(column) ? "active-column" : ""}">${formatCell(row[column])}</td>`)
        .join("");
      return `<tr class="${rowClass(row)}">${cells}</tr>`;
    })
    .join("");

  target.innerHTML = `<thead><tr>${head}</tr></thead><tbody>${body}</tbody>`;
}

function pickColumns(rows, columns) {
  return rows.map((row) =>
    columns.reduce((picked, column) => {
      picked[column] = row[column];
      return picked;
    }, {})
  );
}

function renderTopics() {
  let currentModule = "";
  els.topicList.innerHTML = topics
    .map((topic, index) => {
      const active = index === activeTopic;
      const heading =
        topic.module !== currentModule
          ? `<div class="module-heading"><span>${escapeHtml(topic.module)}</span></div>`
          : "";
      currentModule = topic.module;
      return `
        ${heading}
        <button class="topic-button ${active ? "active" : ""}" type="button" data-topic="${index}" ${active ? 'aria-current="page"' : ""}>
          <span>${String(index + 1).padStart(2, "0")}</span>
          <strong>${escapeHtml(topic.title)}</strong>
          <em>${escapeHtml(topic.kind)}</em>
        </button>
      `;
    })
    .join("");
}

function renderLearn(topic) {
  els.lessonKind.textContent = topic.kind;
  els.lessonStep.textContent = topic.focus;
  els.topicTitle.textContent = topic.title;
  els.topicSummary.textContent = topic.summary;
  els.plainEnglish.textContent = topic.plain;
  els.conceptCards.innerHTML = topic.concepts
    .map(([title, text]) => `<article><h4>${escapeHtml(title)}</h4><p>${escapeHtml(text)}</p></article>`)
    .join("");
}

function getTableRows(tableName) {
  return tableName === "customers" ? customers : orders;
}

function renderDataset(topic) {
  const sourceTableShell = els.sourceTable.closest(".table-scroll");

  if (topic.contextCards) {
    els.datasetHeading.textContent = "Understand the scenario";
    sourceTableShell.hidden = true;
    els.tableTabs.innerHTML = `
      <button type="button" class="active" aria-pressed="true">${escapeHtml(topic.module)}</button>
    `;
    els.datasetNote.textContent = topic.contextNote;
    els.tableSummary.innerHTML = `
      <div>
        <h4>${escapeHtml(topic.contextTitle)}</h4>
        <p>${topic.contextCards.length} focus areas</p>
      </div>
      <dl>
        ${topic.contextCards
          .map(
            ([title, text]) => `
              <div class="active">
                <dt>${escapeHtml(title)}</dt>
                <dd>${escapeHtml(text)}</dd>
              </div>
            `
          )
          .join("")}
      </dl>
    `;
    els.sourceTable.innerHTML = "";
    return;
  }

  els.datasetHeading.textContent = "Understand the tables first";
  sourceTableShell.hidden = false;
  const tableNames = ["customers", "orders"];
  if (!tableNames.includes(activeTable)) activeTable = topic.table;

  els.tableTabs.innerHTML = tableNames
    .map(
      (tableName) => `
        <button type="button" class="${activeTable === tableName ? "active" : ""}" data-table="${tableName}" aria-pressed="${activeTable === tableName}">
          ${escapeHtml(tableName)}
        </button>
      `
    )
    .join("");

  const rows = getTableRows(activeTable);
  const activeColumns = activeTable === topic.table ? topic.activeColumns : [];
  const schemaRows = schemas[activeTable];
  els.datasetNote.textContent =
    activeTable === topic.table
      ? `Highlighted columns are used in this ${topic.title} example.`
      : "This related table is here for context.";

  els.tableSummary.innerHTML = `
    <div>
      <h4>${escapeHtml(activeTable)}</h4>
      <p>${rowLabel(rows)} | ${schemaRows.length} columns</p>
    </div>
    <dl>
      ${schemaRows
        .map(
          ([name, role, note]) => `
            <div class="${activeColumns.includes(name) ? "active" : ""}">
              <dt>${escapeHtml(name)}</dt>
              <dd><strong>${escapeHtml(role)}</strong> ${escapeHtml(note)}</dd>
            </div>
          `
        )
        .join("")}
    </dl>
  `;

  renderTable(els.sourceTable, rows, activeColumns, (row) => {
    if (topic.keptOrderIds && activeTable === "orders") {
      return topic.keptOrderIds.includes(row.order_id) ? "row-kept" : "row-muted";
    }
    return "";
  });
}

function renderExample(topic) {
  const artifact = topic.query || topic.artifact || "";
  const isSqlTopic = topic.practiceMode === "sql";
  els.exampleHeading.textContent = isSqlTopic ? "Read the query from top to bottom" : "Use an interview answer pattern";
  els.artifactEyebrow.textContent = isSqlTopic ? "Query" : "Answer frame";
  els.resultEyebrow.textContent = isSqlTopic ? "Result" : "Checklist";
  els.queryCaption.textContent = topic.caption;
  els.queryText.innerHTML = isSqlTopic ? highlightSql(artifact) : escapeHtml(artifact);
  els.resultMeta.textContent = rowLabel(topic.result);
  renderTable(els.resultTable, topic.result);
  els.executionSteps.innerHTML = topic.steps
    .map(
      ([label, text], index) => `
        <div class="step-item" style="--i:${index}">
          <span>${index + 1}</span>
          <div><strong>${escapeHtml(label)}</strong><p>${escapeHtml(text)}</p></div>
        </div>
      `
    )
    .join("");
  els.transformVisual.innerHTML = renderVisual(topic);
}

function money(value) {
  return `$${value}`;
}

function renderVisual(topic) {
  if (topic.flow) {
    return `<div class="pipeline-flow">${topic.flow.map((step, index) => `<span style="--i:${index}">${escapeHtml(step)}</span>`).join("")}</div>`;
  }

  if (topic.visualCards) {
    return `
      <div class="systems-grid">
        ${topic.visualCards
          .map(
            ([title, text], index) => `
              <article style="--i:${index}">
                <strong>${escapeHtml(title)}</strong>
                <p>${escapeHtml(text)}</p>
              </article>
            `
          )
          .join("")}
      </div>
    `;
  }

  if (topic.visual === "columns") {
    return `
      <div class="column-visual">
        ${schemas.customers
          .map(([column]) => `<span class="${topic.activeColumns.includes(column) ? "active" : ""}">${escapeHtml(column)}</span>`)
          .join("")}
      </div>
      <p>The output keeps <strong>name</strong> and <strong>city</strong>. Other columns still exist in the table, but they are not selected.</p>
    `;
  }

  if (topic.visual === "filter") {
    return orders
      .map((order) => {
        const kept = topic.keptOrderIds.includes(order.order_id);
        return `<div class="filter-chip ${kept ? "kept" : "removed"}"><strong>#${order.order_id}</strong><span>${order.status}</span><span>${money(order.amount)}</span><em>${kept ? "kept" : "removed"}</em></div>`;
      })
      .join("");
  }

  if (topic.visual === "sort") {
    return [...orders]
      .sort((a, b) => b.amount - a.amount)
      .map((order, index) => `<div class="bar-row"><span>${index + 1}</span><strong>#${order.order_id}</strong><i style="--w:${order.amount}%"></i><em>${money(order.amount)}</em></div>`)
      .join("");
  }

  if (topic.visual === "group") {
    return [1, 2, 5]
      .map((id) => {
        const matching = orders.filter((order) => order.customer_id === id);
        const total = matching.reduce((sum, order) => sum + order.amount, 0);
        return `<article class="bucket"><h4>customer_id ${id}</h4><p>${matching.map((order) => money(order.amount)).join(" + ")}</p><strong>SUM = ${money(total)}</strong></article>`;
      })
      .join("");
  }

  if (topic.visual === "having") {
    return [1, 2, 5]
      .map((id) => {
        const count = orders.filter((order) => order.customer_id === id).length;
        return `<article class="bucket ${count >= 2 ? "kept" : "removed"}"><h4>customer_id ${id}</h4><p>COUNT(*) = ${count}</p><strong>${count >= 2 ? "passes" : "removed"}</strong></article>`;
      })
      .join("");
  }

  if (topic.visual === "join" || topic.visual === "leftJoin") {
    const keepLeft = topic.visual === "leftJoin";
    return `
      <div class="join-map">
        <div>${customers.map((customer) => `<span class="${orders.some((order) => order.customer_id === customer.customer_id) || keepLeft ? "kept" : "removed"}">${customer.customer_id} ${customer.name}</span>`).join("")}</div>
        <strong>customer_id</strong>
        <div>${orders.map((order) => `<span class="${customers.some((customer) => customer.customer_id === order.customer_id) ? "kept" : "removed"}">${order.customer_id} order #${order.order_id}</span>`).join("")}</div>
      </div>
    `;
  }

  if (topic.visual === "metrics") {
    return `<div class="metric-grid"><div><span>Paid rows</span><strong>3</strong></div><div><span>SUM</span><strong>${money(120)}</strong></div><div><span>AVG</span><strong>${money(40)}</strong></div></div>`;
  }

  if (topic.visual === "distinct") {
    return `<div class="distinct-flow"><div>${orders.map((order) => `<span class="${order.customer_id === 1 ? "duplicate" : ""}">${order.customer_id}</span>`).join("")}</div><strong>unique</strong><div><span>1</span><span>2</span><span>5</span></div></div>`;
  }

  if (topic.visual === "coalesce") {
    return `<div class="coalesce-flow"><span>Chloe: NULL</span><span>Dion: NULL</span><strong>COALESCE(amount, 0)</strong><span>Chloe: 0</span><span>Dion: 0</span></div>`;
  }

  return `<div class="order-flow">${["FROM", "JOIN", "WHERE", "GROUP BY", "HAVING", "SELECT", "ORDER BY"].map((step) => `<span>${step}</span>`).join("")}</div>`;
}

function getJoinRows(type) {
  const rows = [];
  const matchedOrderIds = new Set();

  customers.forEach((customer) => {
    const matches = orders.filter((order) => order.customer_id === customer.customer_id);
    if (matches.length) {
      matches.forEach((order) => {
        matchedOrderIds.add(order.order_id);
        rows.push({ customer_id: customer.customer_id, name: customer.name, order_id: order.order_id, amount: order.amount });
      });
    } else if (type === "left" || type === "full") {
      rows.push({ customer_id: customer.customer_id, name: customer.name, order_id: null, amount: null });
    }
  });

  if (type === "full") {
    orders
      .filter((order) => !matchedOrderIds.has(order.order_id))
      .forEach((order) => rows.push({ customer_id: order.customer_id, name: null, order_id: order.order_id, amount: order.amount }));
  }

  return rows;
}

function renderJoinLab(topic) {
  els.joinLab.hidden = !topic.hasJoinLab;
  if (!topic.hasJoinLab) return;

  const controls = [
    ["inner", "INNER"],
    ["left", "LEFT"],
    ["full", "FULL OUTER"],
  ];
  els.joinControls.innerHTML = controls
    .map(([value, label]) => `<button type="button" class="${activeJoin === value ? "active" : ""}" data-join="${value}" aria-pressed="${activeJoin === value}">${label}</button>`)
    .join("");

  const joinCustomers = pickColumns(customers, ["customer_id", "name", "city", "segment"]);
  const joinOrders = pickColumns(orders, ["order_id", "customer_id", "amount", "status"]);
  renderTable(els.customersTable, joinCustomers, ["customer_id"], (row) => {
    const match = orders.some((order) => order.customer_id === row.customer_id);
    return match || activeJoin !== "inner" ? "row-kept" : "row-muted";
  });
  renderTable(els.ordersTable, joinOrders, ["customer_id"], (row) => {
    const match = customers.some((customer) => customer.customer_id === row.customer_id);
    return match || activeJoin === "full" ? "row-kept" : "row-muted";
  });

  const rows = getJoinRows(activeJoin);
  els.joinResultMeta.textContent = rowLabel(rows);
  renderTable(els.joinResultTable, rows);
  document.querySelector(".join-diagram").className = `join-diagram ${activeJoin}`;
  els.joinNote.textContent =
    activeJoin === "inner"
      ? "Only matching customer_id values survive."
      : activeJoin === "left"
        ? "Every customer stays; missing order values become NULL."
        : "Everything from both tables stays; missing values become NULL.";
}

function renderPractice() {
  const topic = currentTopic();
  const isSqlPractice = topic.practiceMode === "sql";
  const questions = currentQuestions();
  const question = questions[practiceIndex];
  const completedQuestions = practiceIndex + (solved || revealedSolution || completedSet ? 1 : 0);
  const visibleReport = lastReport || { results: question.rules.map((rule) => ({ label: rule.label, message: rule.message, passed: null })) };
  const passedChecks = visibleReport.results.filter((result) => result.passed).length;
  const totalChecks = visibleReport.results.length;
  const detailsAllowed = checked && (solved || attempts >= 2 || revealedSolution);
  const resultUnlocked = isSqlPractice || solved || revealedSolution;

  els.practiceDifficulty.textContent = question.difficulty;
  els.practiceProgress.textContent = `Question ${practiceIndex + 1} of ${questions.length}`;
  els.scorePill.textContent = `Score ${score} / ${Math.min(completedQuestions, questions.length)}`;
  els.practiceMeter.style.width = `${(Math.min(completedQuestions, questions.length) / questions.length) * 100}%`;
  els.practicePrompt.textContent = question.prompt;
  els.practiceHint.textContent = isSqlPractice
    ? "Use the required output shown on the right, then write one complete SQL query."
    : "Write a concise interview answer in 2-4 sentences.";
  els.practiceHeading.textContent = isSqlPractice ? "Typed SQL practice" : "Scenario answer practice";
  els.editorLabel.textContent = isSqlPractice ? "Write SQL" : "Write answer";
  els.checkQuery.textContent = isSqlPractice ? "Check query" : "Check answer";
  els.sqlAnswer.placeholder = isSqlPractice ? "Write your SQL answer here..." : "Write your interview answer here...";
  els.sqlAnswer.value = typedSql;
  els.attemptMeta.textContent = attempts ? `${attempts} ${attempts === 1 ? "check" : "checks"}` : "Not checked yet";
  els.feedbackTitle.textContent = !checked ? (isSqlPractice ? "Required output" : "Submit to check") : solved ? "Accepted" : revealedSolution ? "Solution revealed" : "Try again";
  els.quizStatus.className = `quiz-status ${!checked ? "idle" : solved ? "accepted" : revealedSolution ? "revealed" : "rejected"}`;
  els.quizStatus.innerHTML = `
    <div>
      <span>${!checked ? "READY" : solved ? "PASS" : revealedSolution ? "REVIEW" : "NOT YET"}</span>
      <strong>${!checked ? "Answer from memory first." : solved ? `${passedChecks}/${totalChecks} requirements met.` : revealedSolution ? "Use this to compare your reasoning." : attempts >= 2 ? "Still missing something important." : "One or more requirements are missing."}</strong>
      <p>${!checked ? "Focus on the prompt and source context." : solved ? "Move on, or review why your answer passed." : revealedSolution ? "Read the sample answer, then continue to the next question." : attempts >= 2 ? "Try once more, review the checks, or reveal the sample answer." : "Try again from the prompt before using hints."}</p>
    </div>
    ${
      detailsAllowed
        ? `<button class="ghost-button compact-button" type="button" data-action="toggle-feedback">${showFeedbackDetails ? "Hide review" : "Show review"}</button>`
        : ""
    }
  `;
  els.checkList.innerHTML = visibleReport.results
    .map((result) => {
      const status = result.passed === null ? "TODO" : result.passed ? "PASS" : "FIX";
      const statusClass = result.passed === null ? "pending" : result.passed ? "pass" : "fail";
      return `
        <div class="check-item ${statusClass}">
          <span>${status}</span>
          <div>
            <strong>${escapeHtml(result.label)}</strong>
            <p>${escapeHtml(result.passed === false ? result.message : isSqlPractice ? "Clause requirement" : "Answer requirement")}</p>
          </div>
        </div>
      `;
    })
    .join("");
  els.checkList.hidden = !detailsAllowed || !showFeedbackDetails;

  els.solutionBox.hidden = !revealedSolution;
  els.solutionBox.querySelector("code").innerHTML = isSqlPractice ? highlightSql(formatSqlForDisplay(question.solution)) : escapeHtml(question.solution);
  els.practiceResultMeta.textContent = isSqlPractice ? `Expected ${rowLabel(question.result)}` : !checked ? "Locked" : resultUnlocked ? `Target ${rowLabel(question.result)}` : "Checked";
  renderTable(els.practiceResultTable, question.result);
  els.practiceResultTable.closest(".practice-result").hidden = !resultUnlocked;

  if (completedSet) {
    els.practiceFeedback.textContent = `Set complete: ${score} / ${questions.length}. Restart this topic or move to the next one.`;
  } else if (revealedSolution) {
    els.practiceFeedback.textContent = isSqlPractice
      ? "Solution revealed. Compare it to your query, then move to the next question."
      : "Sample answer revealed. Compare the structure, then move to the next question.";
  } else if (!checked) {
    els.practiceFeedback.textContent = isSqlPractice
      ? "Write the query from memory, then check it."
      : "Write the answer from memory, then check it.";
  } else if (solved) {
    els.practiceFeedback.textContent = isSqlPractice
      ? "Accepted. Your query has the required clauses for this exercise."
      : "Accepted. Your answer covers the key interview points for this prompt.";
  } else {
    els.practiceFeedback.textContent =
      attempts >= 2
        ? "Not accepted yet. You can inspect the checks now, but try to fix it from the prompt first."
        : "Not accepted yet. Re-read the prompt and try again before using hints.";
  }

  els.nextQuestion.textContent = completedSet ? "Set complete" : practiceIndex === questions.length - 1 ? "Finish set" : "Next question";
  els.nextQuestion.disabled = completedSet || (!solved && !revealedSolution);
  els.checkQuery.disabled = completedSet;
  els.showSolution.disabled = completedSet || revealedSolution || (!solved && attempts < 2);
}

function checkCurrentQuery() {
  if (completedSet) return;
  const topic = currentTopic();
  const question = currentQuestions()[practiceIndex];
  typedSql = els.sqlAnswer.value;
  attempts += 1;
  checked = true;
  revealedSolution = false;
  showFeedbackDetails = false;
  lastReport = validateAnswer(typedSql, question.rules, topic.practiceMode);
  solved = lastReport.passed;

  if (solved && !scoredCurrent) {
    score += 1;
    scoredCurrent = true;
  }

  renderPractice();
}

function revealSolution() {
  if (completedSet) return;
  const topic = currentTopic();
  const question = currentQuestions()[practiceIndex];
  revealedSolution = true;
  checked = true;
  solved = false;
  showFeedbackDetails = true;
  lastReport = validateAnswer(question.solution, question.rules, topic.practiceMode);
  renderPractice();
}

function nextPracticeQuestion() {
  const questions = currentQuestions();
  if (!solved && !revealedSolution) return;
  if (practiceIndex === questions.length - 1) {
    completedSet = true;
    renderPractice();
    return;
  }
  practiceIndex += 1;
  resetPracticeQuestion();
  renderPractice();
  els.sqlAnswer.focus();
}

function renderLesson() {
  const topic = currentTopic();
  els.topicCount.textContent = `${activeTopic + 1} of ${topics.length}`;
  els.progressBar.style.width = `${((activeTopic + 1) / topics.length) * 100}%`;
  activeTable = topic.table;
  activeJoin = topic.title === "LEFT JOIN" ? "left" : "inner";
  resetPractice();

  renderTopics();
  renderLearn(topic);
  renderDataset(topic);
  renderExample(topic);
  renderJoinLab(topic);
  els.practiceStepNumber.textContent = topic.hasJoinLab ? "5" : "4";
  renderPractice();

  els.prevTopic.disabled = activeTopic === 0;
  els.nextTopic.textContent = activeTopic === topics.length - 1 ? "Restart course" : "Next topic";
  els.topicList.querySelector(".active")?.scrollIntoView({ block: "nearest", inline: "center" });
}

els.topicList.addEventListener("click", (event) => {
  const button = event.target.closest("[data-topic]");
  if (!button) return;
  activeTopic = Number(button.dataset.topic);
  renderLesson();
  els.mainContent?.focus();
});

els.tableTabs.addEventListener("click", (event) => {
  const button = event.target.closest("[data-table]");
  if (!button) return;
  activeTable = button.dataset.table;
  renderDataset(currentTopic());
});

els.joinControls.addEventListener("click", (event) => {
  const button = event.target.closest("[data-join]");
  if (!button) return;
  activeJoin = button.dataset.join;
  renderJoinLab(currentTopic());
});

els.sqlAnswer.addEventListener("input", () => {
  typedSql = els.sqlAnswer.value;
});

els.sqlAnswer.addEventListener("keydown", (event) => {
  if ((event.metaKey || event.ctrlKey) && event.key === "Enter") {
    event.preventDefault();
    checkCurrentQuery();
  }
});

els.checkQuery.addEventListener("click", checkCurrentQuery);
els.showSolution.addEventListener("click", revealSolution);
els.feedbackPanel.addEventListener("click", (event) => {
  const button = event.target.closest("[data-action='toggle-feedback']");
  if (!button) return;
  showFeedbackDetails = !showFeedbackDetails;
  renderPractice();
});
els.nextQuestion.addEventListener("click", nextPracticeQuestion);
els.restartPractice.addEventListener("click", () => {
  resetPractice();
  renderPractice();
  els.sqlAnswer.focus();
});

els.copyBtn.addEventListener("click", async () => {
  try {
    const topic = currentTopic();
    await navigator.clipboard.writeText(topic.query || topic.artifact || "");
    els.copyBtn.textContent = "Copied";
    setTimeout(() => {
      els.copyBtn.textContent = "Copy";
    }, 1200);
  } catch {
    els.copyBtn.textContent = "Select text";
  }
});

els.prevTopic.addEventListener("click", () => {
  if (activeTopic === 0) return;
  activeTopic -= 1;
  renderLesson();
  window.scrollTo({ top: 0, behavior: "smooth" });
});

els.nextTopic.addEventListener("click", () => {
  activeTopic = activeTopic === topics.length - 1 ? 0 : activeTopic + 1;
  renderLesson();
  window.scrollTo({ top: 0, behavior: "smooth" });
});

els.jumpExample.addEventListener("click", () => document.getElementById("exampleSection").scrollIntoView({ behavior: "smooth" }));
els.jumpPractice.addEventListener("click", () => document.getElementById("practiceSection").scrollIntoView({ behavior: "smooth" }));

renderLesson();
