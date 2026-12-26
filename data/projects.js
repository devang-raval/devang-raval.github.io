// One entry per project, shown in this order.
//
// To add one: copy an entry, change the text, and put its pictures in images/<id>/.
//   id       short name with dashes. It is also the link: yoursite/#telco-churn
//   colours  background, text, and highlight
//   chart    the name of a chart in js/charts.js. Use "plain" if you haven't made one.
//   hint     what moving across the chart does
//   code     link to the code. Leave it empty and the button is hidden.

const P = "https://github.com/devang-raval/powerbi-analytics-portfolio/tree/main/";

const PROJECTS = [
  {
    id: "lending-club",
    name: "Lending Club credit risk",
    line: "A model against Lending Club's own grades, tested on a year of loans it had never seen.",
    colours: ["#1557ff", "#ffffff", "#bfe0ff"],
    chart: "lending",
    hint: "Move across to change the share of loans you fund.",
    story: "2.26 million loans, a Databricks pipeline, eight models and a Power BI report. The question was whether a model could choose loans better than Lending Club's grade.",
    points: [
      "Funding the best 80% of 2015 loans by model returned 6.2% after fees, against 5.8% using the grade.",
      "People often quote a 20% default rate for this data. Loans that ran their full term defaulted 14.9% of the time. The higher figure comes from counting recent loans that failed early.",
      "Losses in 2015 were 12% higher than the model expected. I'd add a buffer before using it for a forecast."
    ],
    tools: "Databricks, PySpark, Python, scikit-learn, LightGBM, MLflow, Power BI",
    pictures: [["01_overview.jpg", "Overview page"], ["07_models.jpg", "Model comparison page"], ["09_funding.jpg", "Funding strategy page"]],
    code: ""   // add https://github.com/devang-raval/lending-club-credit-risk once that repository is public
  },
  {
    id: "telco-churn",
    name: "Telco churn",
    line: "Who leaves a telecom company, and who to call first.",
    colours: ["#05080f", "#e8f2ff", "#2f8bff"],
    chart: "churn",
    hint: "Move across to switch the contract.",
    story: "7,043 customers of a telecom company. I looked at who had left, what they had in common, and which current customers look the same.",
    points: [
      "26.5% had left, and they accounted for 30.5% of monthly revenue.",
      "Fiber customers leave far more often than DSL customers paying the same amount, 51% against 7%. Price isn't what's driving them away.",
      "If you can only call 30% of customers, calling the ones the model scores highest reaches two thirds of those who would leave."
    ],
    tools: "Python, Power BI, DAX",
    pictures: [["01_overview.jpg", "Overview page"], ["04_model.jpg", "Churn model page"], ["06_action_list.jpg", "Who to call first"]],
    code: P + "Telco%20Churn"
  },
  {
    id: "rossmann-sales",
    name: "Rossmann store sales",
    line: "What a promo day is worth to a store, plus a six-week forecast.",
    colours: ["#dcebff", "#04102e", "#1557ff"],
    chart: "promo",
    hint: "Move across to compare a typical store with a large one.",
    story: "Daily sales for 1,115 German drugstores over two and a half years.",
    points: [
      "Raw sales fell in 2014, but 180 stores have no data for half that year. For stores with a full history, sales grew 2.8%.",
      "On a promo day a typical store gets 20% more shoppers and 15% bigger baskets.",
      "When a competitor opens nearby, sales drop about 7%. Within 500 metres it's 18%."
    ],
    tools: "Python, forecasting, Power BI, DAX",
    pictures: [["01_overview.jpg", "Overview page"], ["02_promotions.jpg", "Promotions page"], ["04_competition.jpg", "Competition page"]],
    code: P + "Rossmann%20Store%20Sales"
  },
  {
    id: "air-quality",
    name: "India air quality",
    line: "The data had Ahmedabad down as India's most polluted city. I live here, so I checked.",
    colours: ["#000000", "#ffffff", "#5fb4ff"],
    chart: "rank",
    hint: "Move across to go from the published data to the corrected version.",
    story: "Air readings for 26 Indian cities from 2015 to 2020. Ahmedabad came out worst by a long way, which didn't match what I see outside.",
    points: [
      "94% of Ahmedabad's CO readings were a copy of its NO column. With that fixed, the city ranks 9th of the 19 with enough data.",
      "NO2 fell 44% and PM2.5 fell 26% during lockdown, after allowing for the usual drop in spring.",
      "PM2.5 roughly doubles the day after Diwali."
    ],
    tools: "Python, forecasting, Power BI, DAX",
    pictures: [["01_overview.jpg", "Overview page"], ["02_ahmedabad_fix.jpg", "Published against corrected"], ["05_events.jpg", "Lockdown and Diwali"]],
    code: P + "India%20Air%20Quality"
  },
  {
    id: "lead-funnel",
    name: "Olist lead funnel",
    line: "What happens to a new seller after they sign up.",
    colours: ["#0b1e5c", "#ffffff", "#7cc4ff"],
    chart: "funnel",
    hint: "Move across to change the type of seller.",
    story: "8,000 marketing leads for a Brazilian marketplace. I followed them past the signed contract to see who went on to sell.",
    points: [
      "56% of the sellers who signed made no sale in their first 90 days.",
      "67 sellers brought in 81% of the early sales.",
      "Social media sends plenty of leads but only 6.3% sign, against nearly 15% from search."
    ],
    tools: "Python, Power BI, DAX",
    pictures: [["01_overview.jpg", "Overview page"], ["02_channels.jpg", "Channels page"], ["04_seller_activation.jpg", "Seller activation page"]],
    code: P + "Olist%20Lead%20Funnel"
  },
  {
    id: "late-deliveries",
    name: "Olist late deliveries",
    line: "How much a late parcel costs you in reviews.",
    colours: ["#05080f", "#e8f2ff", "#ff4a5a"],
    chart: "stars",
    hint: "Move across to make the parcel later.",
    story: "About 98,000 online orders in Brazil. I wanted to know which ones ran late, whose fault it was, and what it did to the reviews.",
    points: [
      "8.5% arrived late or not at all. The usual way of counting gives 6.8%, because it skips 1,700 orders that never turned up.",
      "Most of the delay is with the carrier, which holds late orders about 20 days longer.",
      "Late orders are 1 in 12 of the total and more than a third of the 1 and 2 star reviews."
    ],
    tools: "Python, Power BI, DAX",
    pictures: [["01_overview.jpg", "Overview page"], ["02_delivery.jpg", "Delivery page"], ["05_reviews.jpg", "Reviews page"]],
    code: P + "Olist%20Ecommerce%20Operations"
  },
  {
    id: "fhir-pipeline",
    name: "Healthcare data pipeline",
    line: "Daily loads from a hospital data API, keeping every old version of a record.",
    colours: ["#0b1e5c", "#ffffff", "#5fb4ff"],
    chart: "pipeline",
    hint: "Move across to see what each layer does.",
    story: "A pipeline on Azure Databricks that pulls patients, visits, test results and conditions from a public healthcare API.",
    points: [
      "Data moves through raw, bronze, silver and gold layers, and every run is written to a log table.",
      "When a record changes, the old version is kept with its dates, so you can see what it said on any day.",
      "It runs daily, and a missed day can be loaded later."
    ],
    tools: "Azure Databricks, PySpark, Delta Lake, Unity Catalog",
    pictures: [],
    code: "https://github.com/devang-raval/fhir-databricks-pipeline"
  },
  {
    id: "customer-value",
    name: "Customer value",
    line: "Which customers matter most to a gift wholesaler, and which have gone quiet.",
    colours: ["#000000", "#ffffff", "#2f8bff"],
    chart: "share",
    hint: "Move across the bars to see each group.",
    story: "Two years of invoices from a UK gift wholesaler with 5,851 customers.",
    points: [
      "The best 14% of customers bring in 52% of sales.",
      "829 regular buyers have gone quiet. Getting a fifth of them back would be worth about £600k a year.",
      "For the sales forecast I tried a few methods. Using the same month last year was the most accurate."
    ],
    tools: "Python, RFM and lifetime value models, Power BI, DAX",
    pictures: [["01_overview.jpg", "Overview page"], ["02_customer_segments.jpg", "Customer segments page"], ["03_customer_value.jpg", "Customer value page"]],
    code: P + "Online%20Retail%20RFM%20and%20CLV"
  },
  {
    id: "service-desk",
    name: "IT service desk",
    line: "Why support tickets miss their deadline.",
    colours: ["#bfe0ff", "#04102e", "#1557ff"],
    chart: "handoff",
    hint: "Move across to pass the ticket on more times.",
    story: "24,437 support tickets from a company's IT desk over three months.",
    points: [
      "Tickets nobody passes on are finished on time 88% of the time. After five handoffs it's 21%.",
      "Being busy made little difference once the desk had settled in.",
      "Scoring tickets as they open finds 47% of the late ones in the riskiest 20%."
    ],
    tools: "Python, forecasting, Power BI, DAX",
    pictures: [["01_overview.jpg", "Overview page"], ["03_sla_drivers.jpg", "What drives late tickets"], ["04_handoffs.jpg", "Handoffs page"]],
    code: P + "IT%20Service%20Desk%20SLA"
  },
  {
    id: "medicine-shipments",
    name: "Medicine shipments",
    line: "HIV medicines sent to 43 countries, and two ways to bring the freight bill down.",
    colours: ["#1557ff", "#ffffff", "#bfe0ff"],
    chart: "merge",
    hint: "Move across to merge more shipments.",
    story: "7,030 shipments of medicines and test kits funded by USAID between 2006 and 2015.",
    points: [
      "Sending 20% of shipments in pairs would save about $3.9m. Moving 20% of air freight to sea saves $3.4m but adds around 79 days.",
      "Air looks six times the price of sea per kilo. For loads of the same size it's 1.65 times.",
      "16% of shipments from the warehouse were late, against 7% of those sent direct."
    ],
    tools: "Python, forecasting, Power BI, DAX",
    pictures: [["01_overview.jpg", "Overview page"], ["04_freight.jpg", "Freight page"], ["05_savings.jpg", "Savings page"]],
    code: P + "USAID%20Supply%20Chain"
  },
  {
    id: "ab-test",
    name: "Ad campaign A/B test",
    line: "Did the ad work, and how often do people need to see it?",
    colours: ["#05080f", "#e8f2ff", "#7c9bff"],
    chart: "race",
    hint: "Move across to change how often people saw the ad.",
    story: "An online ad tested on 588,000 people, and a second campaign where a bank phoned 41,000 customers.",
    points: [
      "2.55% bought after seeing the ad, against 1.79% in the control group.",
      "All of that gain came from people who saw it between 21 and 200 times. Two in three saw it less than that.",
      "The bank got better results after cutting its calls to a twelfth and choosing who to ring."
    ],
    tools: "Python, hypothesis testing, Power BI, DAX",
    pictures: [["01_overview.jpg", "Overview page"], ["02_ad_result.jpg", "Test result page"], ["03_rollout.jpg", "Rollout page"]],
    code: P + "Marketing%20Campaigns%20AB%20Test"
  },
  {
    id: "sales-targets",
    name: "Sales against target",
    line: "Which bikes make money, and which ones lose it.",
    colours: ["#ffffff", "#04102e", "#ff4a5a"],
    chart: "margins",
    hint: "Move across to see each product line.",
    story: "Three years of sales from a bike maker, compared with its targets by rep, product and region.",
    points: [
      "Sales are up 28%, but only $1.29 of every $100 is profit. Road and touring bikes lose money.",
      "Six of the monthly targets look ten times too high, probably an extra zero. With those fixed the year is at 112% of target.",
      "Only 3 of 14 reps are on track, mostly because their quotas add up to 2.3 times the company target."
    ],
    tools: "Python, Power BI, DAX, row-level security",
    pictures: [["01_overview.jpg", "Overview page"], ["02_targets.jpg", "Targets page"], ["04_margin.jpg", "Margin page"]],
    code: P + "AdventureWorks%20Sales%20Targets"
  },
  {
    id: "health-band",
    name: "Health band study",
    line: "71 volunteers, eight weeks, and how many were still wearing the band at the end.",
    colours: ["#00163d", "#f2f8ff", "#6fdcff"],
    chart: "pulse",
    hint: "Move across the eight weeks. Each beat stands for a volunteer, and a flat stretch is someone who wasn't wearing the band. The heartbeat is drawn; the percentages are from the study.",
    story: "Volunteers wore a Fitbit for a health study. Before using any of it I had to work out which days they really had it on.",
    points: [
      "On 3 days in 10 they didn't, and the app still recorded about 1,600 calories. Heart rate minutes showed which days those were.",
      "91% wore it in the first week and 64% in the eighth.",
      "To end up with 100 people's worth of data, a study like this should recruit about 131."
    ],
    tools: "Python, Power BI, DAX",
    pictures: [["01_overview.jpg", "Overview page"], ["02_wear.jpg", "Wear page"], ["05_sleep.jpg", "Sleep page"]],
    code: P + "LifeSnaps%20Health%20Band"
  }
];
