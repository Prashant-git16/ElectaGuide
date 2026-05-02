const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');

const User = require('../models/User');
const Election = require('../models/Election');

dotenv.config({ path: path.join(__dirname, '../../.env') });

const electionsData = [
  {
    title: "United States Presidential Election",
    country: "United States",
    electionType: "General",
    date: "2024-11-05",
    registrationDeadline: "2024-10-07",
    description: "The 2024 United States presidential election will be the 60th quadrennial presidential election.",
    officialWebsite: "https://www.usa.gov/voting",
    votingSystem: "The US uses an Electoral College system for presidential elections. Citizens vote for electors pledged to specific candidates.",
    phases: [
      { name: "Primary Season", startDate: "2024-01-15", endDate: "2024-06-04", description: "State primaries and caucuses to select party nominees." },
      { name: "Party Conventions", startDate: "2024-07-15", endDate: "2024-08-22", description: "Official nomination of presidential candidates." },
      { name: "Early Voting", startDate: "2024-09-20", endDate: "2024-11-04", description: "Varies by state, allowing citizens to vote before Election Day." },
      { name: "Election Day", startDate: "2024-11-05", endDate: "2024-11-05", description: "In-person voting across the country." }
    ]
  },
  {
    title: "Indian General Election",
    country: "India",
    electionType: "General",
    date: "2024-06-01",
    registrationDeadline: "2024-03-31",
    description: "General elections to constitute the 18th Lok Sabha.",
    officialWebsite: "https://eci.gov.in/",
    votingSystem: "First-past-the-post voting system to elect members of the Lok Sabha.",
    phases: [
      { name: "Voter Registration", startDate: "2023-11-01", endDate: "2024-03-31", description: "Period to enroll in the electoral roll." },
      { name: "Multi-phase Voting", startDate: "2024-04-19", endDate: "2024-06-01", description: "Voting conducted across 7 phases due to country size." },
      { name: "Counting Day", startDate: "2024-06-04", endDate: "2024-06-04", description: "Votes are counted and results declared." }
    ]
  },
  {
    title: "United Kingdom General Election",
    country: "United Kingdom",
    electionType: "General",
    date: "2024-07-04",
    registrationDeadline: "2024-06-18",
    description: "Election to elect 650 Members of Parliament to the House of Commons.",
    officialWebsite: "https://www.gov.uk/vote-uk-election",
    votingSystem: "First-past-the-post system in 650 single-member constituencies.",
    phases: [
      { name: "Parliament Dissolved", startDate: "2024-05-30", endDate: "2024-05-30", description: "Official start of the election period." },
      { name: "Postal Voting", startDate: "2024-06-20", endDate: "2024-07-03", description: "Registered postal voters cast their ballots." },
      { name: "Polling Day", startDate: "2024-07-04", endDate: "2024-07-04", description: "Polling stations open from 7am to 10pm." }
    ]
  },
  {
    title: "European Parliament Election",
    country: "European Union",
    electionType: "Local",
    date: "2024-06-09",
    registrationDeadline: "2024-05-01",
    description: "Elections to the European Parliament.",
    officialWebsite: "https://elections.europa.eu/",
    votingSystem: "Proportional representation system used across member states.",
    phases: [
      { name: "Campaign Period", startDate: "2024-04-01", endDate: "2024-06-05", description: "Official campaigning across member states." },
      { name: "Voting Period", startDate: "2024-06-06", endDate: "2024-06-09", description: "Different member states vote on different days." }
    ]
  },
  {
    title: "Mexican General Election",
    country: "Mexico",
    electionType: "General",
    date: "2024-06-02",
    registrationDeadline: "2024-01-22",
    description: "Election to elect the President of Mexico, 500 deputies, and 128 senators.",
    officialWebsite: "https://www.ine.mx/",
    votingSystem: "Plurality voting for the President. Mixed system for Congress.",
    phases: [
      { name: "Pre-campaign", startDate: "2023-11-20", endDate: "2024-01-18", description: "Internal party selection processes." },
      { name: "Campaign", startDate: "2024-03-01", endDate: "2024-05-29", description: "Official campaign period." },
      { name: "Election Day", startDate: "2024-06-02", endDate: "2024-06-02", description: "National voting day." }
    ]
  },
  {
    title: "Indonesian General Election",
    country: "Indonesia",
    electionType: "General",
    date: "2024-02-14",
    registrationDeadline: "2023-12-31",
    description: "Election for the President, Vice President, and legislative members.",
    officialWebsite: "https://www.kpu.go.id/",
    votingSystem: "Two-round system for President; open-list proportional representation for legislature.",
    phases: [
      { name: "Campaign", startDate: "2023-11-28", endDate: "2024-02-10", description: "Official campaign period." },
      { name: "Quiet Period", startDate: "2024-02-11", endDate: "2024-02-13", description: "No campaigning allowed." },
      { name: "Voting Day", startDate: "2024-02-14", endDate: "2024-02-14", description: "Simultaneous national voting." }
    ]
  },
  {
    title: "South African General Election",
    country: "South Africa",
    electionType: "General",
    date: "2024-05-29",
    registrationDeadline: "2024-02-23",
    description: "Election to elect a new National Assembly and provincial legislatures.",
    officialWebsite: "https://www.elections.org.za/",
    votingSystem: "Proportional representation with closed lists.",
    phases: [
      { name: "Voter Registration Weekend", startDate: "2024-02-03", endDate: "2024-02-04", description: "Final mass registration drive." },
      { name: "Special Voting", startDate: "2024-05-27", endDate: "2024-05-28", description: "For those unable to vote on election day." },
      { name: "Election Day", startDate: "2024-05-29", endDate: "2024-05-29", description: "National public holiday for voting." }
    ]
  },
  {
    title: "South Korean Legislative Election",
    country: "South Korea",
    electionType: "Local",
    date: "2024-04-10",
    registrationDeadline: "2024-03-20",
    description: "Election for the 300 members of the National Assembly.",
    officialWebsite: "https://www.nec.go.kr/",
    votingSystem: "Parallel voting: First-past-the-post and proportional representation.",
    phases: [
      { name: "Overseas Voting", startDate: "2024-03-27", endDate: "2024-04-01", description: "Voting for citizens living abroad." },
      { name: "Early Voting", startDate: "2024-04-05", endDate: "2024-04-06", description: "Two days of early voting." },
      { name: "Election Day", startDate: "2024-04-10", endDate: "2024-04-10", description: "Main voting day." }
    ]
  },
  {
    title: "Taiwanese Presidential Election",
    country: "Taiwan",
    electionType: "General",
    date: "2024-01-13",
    registrationDeadline: "2023-12-24",
    description: "Election for the President and Vice President of the Republic of China.",
    officialWebsite: "https://www.cec.gov.tw/",
    votingSystem: "First-past-the-post plurality voting system.",
    phases: [
      { name: "Registration", startDate: "2023-11-20", endDate: "2023-11-24", description: "Candidate registration period." },
      { name: "Campaign", startDate: "2023-12-16", endDate: "2024-01-12", description: "Official televised debates and campaigning." },
      { name: "Election Day", startDate: "2024-01-13", endDate: "2024-01-13", description: "Voting day." }
    ]
  },
  {
    title: "Russian Presidential Election",
    country: "Russia",
    electionType: "General",
    date: "2024-03-17",
    registrationDeadline: "2024-01-31",
    description: "Election for the President of Russia.",
    officialWebsite: "http://www.cikrf.ru/",
    votingSystem: "Two-round system.",
    phases: [
      { name: "Candidate Registration", startDate: "2023-12-07", endDate: "2024-01-31", description: "Collection of signatures and registration." },
      { name: "Voting Days", startDate: "2024-03-15", endDate: "2024-03-17", description: "Three-day voting period." }
    ]
  },
  {
    title: "Brazilian Municipal Elections",
    country: "Brazil",
    electionType: "Local",
    date: "2024-10-06",
    registrationDeadline: "2024-05-08",
    description: "Elections for mayors and city councilors across Brazil's 5,568 municipalities.",
    officialWebsite: "https://www.tse.jus.br/",
    votingSystem: "Electronic voting machines. Majoritarian for mayors, proportional for councilors.",
    phases: [
      { name: "Party Conventions", startDate: "2024-07-20", endDate: "2024-08-05", description: "Selection of candidates." },
      { name: "Campaigning", startDate: "2024-08-16", endDate: "2024-10-05", description: "Official campaign period including TV/radio." },
      { name: "First Round", startDate: "2024-10-06", endDate: "2024-10-06", description: "Main election day." },
      { name: "Second Round", startDate: "2024-10-27", endDate: "2024-10-27", description: "Runoff for cities >200,000 voters if no majority." }
    ]
  },
  {
    title: "Pakistan General Election",
    country: "Pakistan",
    electionType: "General",
    date: "2024-02-08",
    registrationDeadline: "2023-10-25",
    description: "Election to elect the members of the National Assembly.",
    officialWebsite: "https://www.ecp.gov.pk/",
    votingSystem: "First-past-the-post for general seats; proportional representation for reserved seats.",
    phases: [
      { name: "Scrutiny", startDate: "2023-12-25", endDate: "2023-12-30", description: "Scrutiny of candidate nomination papers." },
      { name: "Campaigning", startDate: "2024-01-13", endDate: "2024-02-06", description: "Public campaign period." },
      { name: "Polling Day", startDate: "2024-02-08", endDate: "2024-02-08", description: "Voting across the country." }
    ]
  },
  {
    title: "Australian Local Government Elections (NSW)",
    country: "Australia",
    state: "New South Wales",
    electionType: "Local",
    date: "2024-09-14",
    registrationDeadline: "2024-08-05",
    description: "Elections for local councils in New South Wales.",
    officialWebsite: "https://elections.nsw.gov.au/",
    votingSystem: "Compulsory voting. Proportional representation using single transferable vote.",
    phases: [
      { name: "Nominations", startDate: "2024-08-05", endDate: "2024-08-14", description: "Candidate nominations." },
      { name: "Pre-poll Voting", startDate: "2024-09-07", endDate: "2024-09-13", description: "Early voting period." },
      { name: "Election Day", startDate: "2024-09-14", endDate: "2024-09-14", description: "Compulsory in-person voting." }
    ]
  },
  {
    title: "Canadian Federal By-elections",
    country: "Canada",
    electionType: "Primary",
    date: "2024-03-04",
    registrationDeadline: "2024-02-27",
    description: "By-elections to fill vacancies in the House of Commons.",
    officialWebsite: "https://www.elections.ca/",
    votingSystem: "First-past-the-post in single-member electoral districts.",
    phases: [
      { name: "Advance Polling", startDate: "2024-02-23", endDate: "2024-02-26", description: "Early voting days." },
      { name: "Election Day", startDate: "2024-03-04", endDate: "2024-03-04", description: "By-election voting." }
    ]
  },
  {
    title: "Swiss Federal Referendums",
    country: "Switzerland",
    electionType: "Referendum",
    date: "2024-03-03",
    registrationDeadline: "2024-02-01",
    description: "Popular votes on federal initiatives including pension reforms.",
    officialWebsite: "https://www.ch.ch/",
    votingSystem: "Direct democracy with postal voting widely used.",
    phases: [
      { name: "Information Booklet Delivery", startDate: "2024-01-28", endDate: "2024-02-04", description: "Voters receive official explanations." },
      { name: "Postal Voting", startDate: "2024-02-10", endDate: "2024-03-02", description: "Voters return their ballots by mail." },
      { name: "Voting Sunday", startDate: "2024-03-03", endDate: "2024-03-03", description: "Polling stations open for in-person voting." }
    ]
  }
];

const seedDatabase = async () => {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('📦 Connected to MongoDB for Seeding...');

    // Clear existing data
    await User.deleteMany({});
    await Election.deleteMany({});
    console.log('🧹 Cleared existing Users and Elections.');

    // Create Admin User
    const adminUser = new User({
      name: 'Admin User',
      email: 'admin@electaguide.com',
      password: 'password123', // Note: pre-save hook will hash this
      role: 'admin',
      isVerified: true,
      preferences: {
        country: 'United States',
        language: 'English',
        notifications: true
      }
    });
    await adminUser.save();
    console.log('👤 Created Admin User: admin@electaguide.com / password123');

    // Create 15 Elections
    const insertedElections = await Election.insertMany(electionsData);
    console.log(`🗳️ Created ${insertedElections.length} Elections.`);

    console.log('✅ Seeding Complete!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Seeding failed:', error);
    process.exit(1);
  }
};

seedDatabase();
