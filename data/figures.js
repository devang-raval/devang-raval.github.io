// Real figures behind the small charts, taken from each project's own tables.

const FIGURES = {
  // Telco churn: contract, % who left
  contracts: [["Monthly", 42.7], ["One year", 11.3], ["Two years", 2.8]],

  // Rossmann: extra sales on a promo day, %
  promo: [["Typical store", 39], ["Large stores", 14]],

  // India air quality: % of days rated Poor or worse, as published and after the fix
  cities: [["Ahmedabad", 81.9, 23.4], ["Delhi", 65.1, 56.6], ["Patna", 53.5, 50.9], ["Gurugram", 51.8, 50.7], ["Lucknow", 49.4, 48.8], ["Talcher", 29.4, 31.1], ["Guwahati", 26.9, 26.6], ["Kolkata", 26.3, 24.8], ["Jorapokhar", 22.4, 20.8], ["Brajrajnagar", 21.9, 23.6], ["Jaipur", 11.2, 9.7], ["Amritsar", 10.7, 11.4], ["Visakhapatnam", 7.9, 8.5], ["Chennai", 6.7, 7.1], ["Amaravati", 6.5, 6.5], ["Mumbai", 4.6, 4.9], ["Hyderabad", 3.8, 3.7], ["Bengaluru", 2.1, 2.5], ["Thiruvananthapuram", 0.4, 0.3]],

  // Olist sellers: type, % with a sale in their first 90 days
  sellers: [["Online, big", 64], ["Online, medium", 47], ["Industry", 35], ["Offline", 27]],

  // Olist deliveries: when the order arrived, average stars
  reviews: [["10+ days early", 4.3], ["A few days early", 4.2], ["On the day", 4.0], ["1 to 3 days late", 3.3], ["4 to 7 days late", 2.1], ["8+ days late", 1.7]],

  // Online retail: customer group, % of customers, % of sales
  segments: [["Champions", 14, 52], ["Loyal", 20, 28], ["At risk", 13, 6], ["Lost", 15, 2], ["Everyone else", 38, 12]],

  // Service desk: % of tickets fixed on time after 0, 1, 2, 3, 4 and 5+ handoffs
  handoffs: [88, 71, 51, 45, 40, 21],

  // Medicine shipments: freight saved, $ million, for every 1% of shipments merged in pairs
  merged: 0.195,

  // A/B test: times the ad was seen, extra sales against the control group, %. 0 means no clear difference
  views: [["1 to 20", 0], ["21 to 50", 34], ["51 to 100", 101], ["101 to 200", 66], ["Over 200", 0]],

  // AdventureWorks: product line, profit over three years, $ million
  margins: [["Mountain bikes", 1.56], ["Mountain frames", 0.47], ["Wheels", 0.18], ["Road frames", 0.14], ["The rest", 0.77], ["Jerseys", -0.12], ["Touring bikes", -0.95], ["Road bikes", -1.05]],

  // Health band: % of volunteers wearing it on each day of the study
  wear: [100, 90, 93, 91, 90, 81, 91, 84, 89, 90, 89, 86, 87, 84, 86, 81, 81, 86, 86, 86, 86, 77, 83, 80, 73, 77, 73, 77, 76, 74, 79, 76, 70, 74, 73, 70, 76, 70, 71, 73, 73, 64, 66, 67, 69, 66, 61, 69, 67, 67, 63, 66, 63, 64, 61, 61]
};
