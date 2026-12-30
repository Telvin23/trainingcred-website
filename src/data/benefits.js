// Why the training matters, per focus area: shown on every course page of that area.
// A course can bring its own text (orgBenefits, personalBenefits, tools in public/course-data/<slug>.json), which wins.
// org = for the organisation, me = for the participant, tools = what the exercises use.
export const BENEFITS = {
  'finance-accounting-treasury': {
    org: ['Budgets, forecasts and reports that managers and funders can rely on', 'Stronger internal controls and fewer audit findings', 'Better decisions on cash, cost and investment', 'Accounts that are closed and reported on time'],
    me: ['Practical skill in analysis, modelling and reporting', 'Confidence when explaining figures to non-finance colleagues', 'A stronger case for senior finance and treasury roles', 'Working templates you can reuse in your own office'],
    tools: ['Excel models', 'Budget and cash flow templates', 'Financial statements for analysis'] },
  'banking-credit-regulation': {
    org: ['Sounder lending decisions and earlier warning of problem loans', 'Closer alignment with central bank and Basel requirements', 'Lower losses from credit, market and operational risk', 'Clearer reporting to the board and the regulator'],
    me: ['Structured methods for assessing borrowers and exposures', 'Up-to-date understanding of banking regulation', 'Better prepared for credit, risk and compliance roles', 'Confidence when presenting to a credit committee'],
    tools: ['Excel', 'Credit assessment templates', 'Bank financial statements'] },
  'health-safety-environment': {
    org: ['Fewer incidents, injuries and stoppages', 'Better compliance with safety law and ISO 45001', 'Faster, calmer response when something goes wrong', 'A safety culture that staff and contractors take part in'],
    me: ['Practical skill in risk assessment and inspection', 'Confidence to stop unsafe work and explain why', 'Stronger standing for HSE and supervisory roles', 'Checklists and forms you can use on site the next day'],
    tools: ['Risk assessment forms', 'Permit and inspection checklists', 'Incident case studies'] },
  'energy-water-climate-environment': {
    org: ['More reliable supply and lower losses', 'Better planned, better costed energy and water projects', 'Stronger contracts and compliance with sector regulation', 'Safer operations across plants, networks and sites'],
    me: ['Up-to-date technical and commercial knowledge of the sector', 'Ability to compare options and defend a recommendation', 'Readiness for lead roles in utilities, energy and extractives', 'Contacts with professionals facing the same problems'],
    tools: ['Excel sizing and cost models', 'Project case studies', 'Checklists and contract extracts'] },
  'environment-climate': {
    org: ['Stronger compliance with environmental law and licence conditions', 'Better access to climate and donor finance', 'Credible sustainability and climate reporting', 'Lower exposure to climate and environmental risk'],
    me: ['Ability to turn climate science and policy into action', 'Practical skill in assessment, monitoring and reporting', 'A stronger profile for environment, ESG and climate roles', 'Confidence when working with regulators and communities'],
    tools: ['Impact assessment templates', 'Emission calculation sheets', 'Published reports for review'] },
  'agriculture-food-rural': {
    org: ['Higher yields and lower losses after harvest', 'Safer food and easier access to better markets', 'Programmes that farmers actually adopt', 'Better use of land, water and inputs'],
    me: ['Practical methods you can apply in the field', 'Ability to advise farmers and agribusinesses with evidence', 'Stronger skills for extension, programme and agribusiness roles', 'Knowledge of climate-smart and digital farming practice'],
    tools: ['Farm budgets in Excel', 'Field assessment forms', 'Value chain case studies'] },
  'facilities-assets-property': {
    org: ['Lower running costs and longer asset life', 'Fewer breakdowns and complaints', 'Better value from property and service contracts', 'Buildings that meet safety and energy requirements'],
    me: ['A clear method for planning maintenance and budgets', 'Confidence when managing contractors and tenants', 'A stronger profile for facilities, asset and property roles', 'Templates for registers, inspections and service levels'],
    tools: ['Asset registers', 'Maintenance plans in Excel', 'Service level templates'] },
  'health-systems': {
    org: ['Better service delivery and use of health resources', 'Health data that managers can trust and act on', 'Stronger programmes and donor reporting', 'Improved quality and patient safety'],
    me: ['Practical skill in health planning and data use', 'Ability to lead improvement in your facility or programme', 'A stronger profile for health management roles', 'Shared experience with colleagues from other health systems'],
    tools: ['Excel', 'Health programme case studies', 'Planning and reporting templates'] },
  'procurement-supply-chain': {
    org: ['Better value and fewer delays in buying', 'Transparent processes that stand up to audit', 'Lower stock, transport and contract costs', 'Suppliers that perform to agreed standards'],
    me: ['A structured approach from need to contract close-out', 'Confidence in evaluation and negotiation', 'A stronger profile for senior procurement and logistics roles', 'Ready-made templates for tenders and supplier scorecards'],
    tools: ['Tender and evaluation templates', 'Excel spend and stock analysis', 'Supplier scorecards'] },
  'monitoring-evaluation-accountability-and-learning': {
    org: ['Evidence that shows what works and what to change', 'Stronger reports to donors, boards and communities', 'Better quality data from the field', 'Lessons that shape the next programme'],
    me: ['Ability to design indicators and results frameworks', 'Practical skill in data collection and analysis', 'A stronger profile for M&E roles in NGOs and government', 'Clearer evaluation and donor reports'],
    tools: ['Logframes and indicator plans', 'Excel', 'Mobile data collection forms'] },
  'project-programme-management': {
    org: ['Projects delivered closer to time, scope and budget', 'Better control of risks and changes', 'Donor and sponsor requirements met', 'Lessons carried from one project to the next'],
    me: ['A complete method for planning and controlling projects', 'Confidence when leading teams and stakeholders', 'Preparation for larger projects and grants', 'Plans, registers and reports you can reuse'],
    tools: ['Project plans and Gantt charts', 'Risk and issue registers', 'Budget tracking sheets'] },
  'leadership-management': {
    org: ['Managers who set direction and follow through', 'Better engagement and lower staff turnover', 'Clearer strategy and faster decisions', 'A stronger bench of future leaders'],
    me: ['Greater self-awareness as a leader', 'Practical tools for coaching, delegation and difficult talks', 'Readiness for senior responsibility', 'A personal action plan to use after the course'],
    tools: ['Self-assessments', 'Role plays', 'Leadership and strategy case studies'] },
  'people-hr-talent': {
    org: ['Better hiring, development and retention of staff', 'Fair and consistent people practices', 'Clearer communication across teams', 'Fewer disputes and lower legal risk'],
    me: ['Practical skills you can use with people every day', 'Confidence in writing, speaking and handling conflict', 'A stronger profile for HR, administration and team roles', 'Policies, forms and scripts to adapt at work'],
    tools: ['Role plays', 'HR forms and policy samples', 'Writing and presentation exercises'] },
  'public-sector-law-governance': {
    org: ['Stronger accountability and public trust', 'Better compliance with laws and regulations', 'Boards and committees that work well', 'Lower legal and reputational risk'],
    me: ['A clear understanding of your legal and governance duties', 'Skill in drafting and reviewing key documents', 'A stronger profile for governance, legal and policy roles', 'Confidence when advising senior officials'],
    tools: ['Policy and legal document samples', 'Governance checklists', 'Public sector case studies'] },
  'ict-digital-ai': {
    org: ['Systems that are secure, reliable and well documented', 'Faster delivery of digital services', 'Lower risk of data loss, downtime and breaches', 'Technology spending tied to real business needs'],
    me: ['Hands-on practice with current tools and methods', 'Ability to explain technical choices to managers', 'A stronger profile for technical and digital roles', 'Working examples you can build on after the course'],
    tools: ['Guided labs', 'Architecture and configuration examples', 'Incident and project case studies'] },
  'hospitality-tourism-travel': {
    org: ['Better guest reviews and more repeat business', 'Consistent service standards across shifts', 'Higher occupancy and spend per guest', 'Smoother daily operations'],
    me: ['Professional service and supervision skills', 'Confidence in handling complaints', 'A stronger profile for supervisory and management roles', 'Checklists and standards to use on your next shift'],
    tools: ['Service role plays', 'Standard operating procedures', 'Revenue and occupancy exercises'] },
  'sales-marketing-customer': {
    org: ['More qualified leads and better conversion', 'Higher customer satisfaction and retention', 'Marketing spend that can be measured', 'A consistent brand across channels'],
    me: ['Practical skill in planning and measuring campaigns', 'Confidence in selling, negotiating and serving customers', 'A stronger profile for commercial and marketing roles', 'Plans and scripts to use straight away'],
    tools: ['Campaign and sales plans', 'Website and sales reports', 'Role plays'] },
  'data-analytics-bi': {
    org: ['Decisions based on evidence instead of guesswork', 'Reports that take hours, not days', 'One agreed version of the numbers', 'Earlier sight of problems and opportunities'],
    me: ['Hands-on practice with real datasets', 'Ability to explain findings clearly to managers', 'A stronger profile for analyst and data roles', 'Worked files you can adapt to your own data'],
    tools: ['Practice datasets', 'Analysis and dashboard software used in the course', 'Report and dashboard examples'] },
  'humanitarian-development': {
    org: ['Programmes that reach the right people safely', 'Compliance with donor and humanitarian standards', 'Stronger coordination with partners and government', 'Communities that take part in decisions'],
    me: ['Practical skill in assessment, targeting and delivery', 'Knowledge of humanitarian principles and standards', 'A stronger profile for NGO, UN and government roles', 'Tools that can be used in the field'],
    tools: ['Needs assessment forms', 'Programme case studies', 'Coordination simulations'] },
  'audit-risk-compliance': {
    org: ['Earlier detection of fraud, errors and control gaps', 'Audits focused on the risks that matter', 'Better compliance with laws and standards', 'Stronger assurance for the board'],
    me: ['A structured approach to planning, testing and reporting', 'Confidence when raising difficult findings', 'A stronger profile for audit, risk and compliance roles', 'Working papers and registers to adapt'],
    tools: ['Risk registers', 'Audit working papers', 'Fraud and compliance case studies'] },
  'economics-policy-public-sector': {
    org: ['Policies built on evidence and realistic costs', 'Better use of public money', 'Stronger planning and reporting across departments', 'Services that respond to what citizens need'],
    me: ['Skill in analysing policy options and budgets', 'Clearer briefs and advice to decision makers', 'A stronger profile for policy and planning roles', 'Shared experience with officials from other countries'],
    tools: ['Policy briefs', 'Budget analysis in Excel', 'Country case studies'] },
  'records-knowledge-management': {
    org: ['Records found in minutes, not days', 'Better compliance with records and data protection law', 'Lower risk of loss, duplication and leaks', 'Knowledge that stays when staff leave'],
    me: ['Practical skill in classification, retention and digitisation', 'Ability to plan the move from paper to digital', 'A stronger profile for records, registry and information roles', 'Schedules and file plans to adapt at work'],
    tools: ['File plans and retention schedules', 'Digitisation checklists', 'Document system demonstrations'] },
}
