import csv,json,os
R=os.path.expanduser("~/workspace/research/gwinnett-politics"); D=os.path.expanduser("~/workspace/apps/gwinnett-townhall/src/data")
def rd(n):
    with open(os.path.join(R,n)) as f: return list(csv.DictReader(f))
json.dump(rd("05-people-and-power.csv"),open(f"{D}/officials.json","w"),indent=1)
json.dump(rd("events-jan-2027.csv"),open(f"{D}/events.json","w"),indent=1)
issues=[
 {"name":"Housing <50% AMI + evictions","level":"county","decider":"City/County zoning · state tenant law","score":25,"preempted":"Rent control §44-7-19","objective":"Minimize rent burden + displacement","fact":"−22,176 homes <30% AMI; +32,360 at 50–80% (ACS 2024)","action":"Comment on rezonings; fund right-to-counsel + CLT"},
 {"name":"Transit / Duluth microtransit","level":"county","decider":"BOC + voters for tax","score":25,"preempted":"New 1% tax needs referendum","objective":"Maximize access per $ for carless residents","fact":"Transit penny failed 1971/2019/2020/2024 (47–53%)","action":"Demand Duluth microtransit zone without penny-tax wait"},
 {"name":"GCPS schools","level":"school","decider":"Elected GCPS board","score":25,"preempted":"SB 1, state curriculum law","objective":"Maximize learning+belonging, minimize exclusion","fact":"~182k students; FY2027 ~$3.53B","action":"Board comment (3 min, sign up by Wed noon to be safe)"},
 {"name":"Budget / SPLOST formation","level":"county","decider":"BOC; voters for SPLOST","score":24,"preempted":"SPLOST capital-only","objective":"Progressive revenue for operations","fact":"2027 budget $2.65B proposed; adoption Jan 5","action":"Online budget comment by Dec 31, 11:45pm"},
 {"name":"Immigration / HB 1105","level":"state","decider":"Federal ICE · state mandate · Sheriff","score":20,"preempted":"Sanctuary refusal preempted","objective":"Minimize family separation + fear","fact":"28.4% foreign-born; 287(g) ended 2021, HB 1105 mandates detainers","action":"Records requests + legal defense fund"},
 {"name":"Healthcare / Pathways","level":"state","decider":"State Medicaid + federal CMS","score":20,"preempted":"Expansion is state/federal","objective":"Maximize covered, treated people","fact":"8,077 enrolled vs 180–200k gap; 15.3% uninsured","action":"Build navigator tooling; charity-care audits"},
 {"name":"LGBTQ / trans rights","level":"state","decider":"State legislature (SB 1/140/185)","score":20,"preempted":"Local override preempted","objective":"Maximize autonomy + participation","fact":"SB 1 (2025) sports/facilities; SB 140 care ban minors","action":"Library defense; Georgia Equality training Jan 23"},
 {"name":"Voting access","level":"state","decider":"State SB 202 · county administers","score":18,"preempted":"2020 rules can't restore locally","objective":"Maximize eligible turnout","fact":"37k challenged 2022, zero ineligible found","action":"Max early-voting hours; cure assistance"},
 {"name":"Policing / jail","level":"county","decider":"BOC budget · Sheriff · cities","score":15,"preempted":"State criminal law","objective":"Minimize harm, not arrests","fact":"Public safety ~25.6% of FY2024 spend (verify ACFR)","action":"Alt-response pilots; budget testimony"},
 {"name":"Data centers","level":"county","decider":"Zoning · utilities · state tax","score":14,"preempted":"State tax breaks","objective":"Jobs+tax per MW/gallon/acre","fact":"By-right in M-1/M-2; counts UNVERIFIED","action":"Special-use permit + water/power disclosure"},
 {"name":"Labor / living wage","level":"state","decider":"State + federal FLSA","score":12,"preempted":"§34-4-3.1 bans local wage laws","objective":"Maximize worker income/security","fact":"GA statute $5.15; federal $7.25 governs most","action":"Public-employee living wage; repeal campaign"},
 {"name":"Water / climate / roads","level":"county","decider":"DWR/BOC · GDOT · FEMA","score":12,"preempted":"Lanier allocation state/federal","objective":"Minimize shutoffs, flood harm, deaths","fact":"Sole source Lake Lanier; 2009 flood >100 homes lost","action":"Lifeline rates; sidewalk audits; floodplain no-build"},
]
json.dump(issues,open(f"{D}/issues.json","w"),indent=1)
actions=[
 {"title":"Submit 2027 county budget comment","when":"By Dec 31, 2026 · 11:45pm","level":"county","virtual":True,"score":25,"who":"Chair Hendrickson / BOC","link":"https://www.gwinnettcounty.gov/-/news-events/stories/story-details/chairwoman-proposes-2027-budget"},
 {"title":"Gwinnett Democrats general meeting (virtual)","when":"Thu Jan 7, 2027 · 7pm","level":"county","virtual":True,"score":20,"who":"Gwinnett Democrats","link":"https://www.mobilize.us/georgiademocrats/?country=US&state=GA"},
 {"title":"Georgia Equality advocacy training (Zoom)","when":"Sat Jan 23, 2027 · 11:30am","level":"state","virtual":True,"score":20,"who":"Georgia Equality","link":"https://secure.ngpvan.com/40mOpelgK0609NVGBG6n3w2"},
 {"title":"Apply to serve on a county board","when":"January appointment season","level":"county","virtual":True,"score":18,"who":"Commissioner Carden (District 1)","link":"https://www.gwinnettcounty.gov/government/departments/board-of-commissioners/about"},
 {"title":"Duluth City Council — matters from citizens","when":"Mon Jan 11, 2027 · 6pm","level":"city","virtual":False,"score":16,"who":"Mayor Whitlock + Council","link":"https://www.duluthga.net/government/mayor___city_council/index.php"},
 {"title":"Atlanta DSA convention — Gwinnett Branch seats","when":"Sat Jan 16, 2027 · 2–6pm Atlanta","level":"county","virtual":False,"score":18,"who":"Atlanta DSA","link":"https://atldsa.org/2027-convention/"},
 {"title":"Fair Districts GA virtual town hall","when":"Tue Jan 19, 2027 · 7pm","level":"state","virtual":True,"score":15,"who":"Fair Districts GA","link":"https://www.eventbrite.com/e/fair-districts-ga-virtual-town-hall-the-moment-is-now-time-for-change-tickets-2007324322083?aff=ebdssbdestsearch"},
 {"title":"First open-records request + publish log","when":"Days 14–30","level":"county","virtual":True,"score":16,"who":"County Clerk / custodian","link":"https://law.justia.com/codes/georgia/2018/title-50/chapter-18/article-4/section-50-18-71/"},
]
json.dump(actions,open(f"{D}/actions.json","w"),indent=1)
json.dump({"accessed":"2026-12-29","population":"1,018,099 (2025 est.)","foreignBorn":"28.4%","medianRent":"$1,810","countyBudget":"$2.65B proposed 2027","gcpsBudget":"~$3.53B FY2027","salesTax":"6% (4+1 SPLOST+1 E-SPLOST)"},open(f"{D}/sources.json","w"),indent=1)
print("data ok")
