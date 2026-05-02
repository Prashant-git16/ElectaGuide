/**
 * ElectaGuide — Database Seed Script
 * Run: node src/utils/seedData.js
 * Clears Elections + seeds 15 real-world elections and 1 admin user.
 */

'use strict';

const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../../.env') });

const mongoose = require('mongoose');
const bcrypt   = require('bcryptjs');
const Election = require('../models/Election');
const User     = require('../models/User');
const logger   = require('./logger');

// ─────────────────────────────────────────────────────────────────────────────
// Election Seed Data — 15 real elections
// ─────────────────────────────────────────────────────────────────────────────

const elections = [
  {
    title:               'United States Presidential Election 2024',
    country:             'United States',
    state:               null,
    electionType:        'general',
    date:                new Date('2024-11-05'),
    registrationDeadline: new Date('2024-10-07'),
    description:         'The 60th quadrennial presidential election. Citizens vote for the President and Vice President of the United States using the Electoral College system.',
    officialWebsite:     'https://www.usa.gov/election',
    votingSystem:        'Electoral College (First-Past-The-Post per state)',
    isFeatured:          true,
    isActive:            true,
    tags:                ['presidential', 'federal', 'north-america'],
    phases: [
      { name: 'Voter Registration Period',    startDate: new Date('2024-01-01'), endDate: new Date('2024-10-07'), description: 'Deadlines vary by state. 37 states offer online registration.',                    color: '#4F46E5' },
      { name: 'Early Voting Period',          startDate: new Date('2024-10-15'), endDate: new Date('2024-11-04'), description: 'Available in most states. Check your state\'s election office for exact dates.',    color: '#7C3AED' },
      { name: 'Mail-In/Absentee Voting',      startDate: new Date('2024-09-15'), endDate: new Date('2024-11-05'), description: 'Request and return deadlines vary by state.',                                      color: '#DB2777' },
      { name: 'Election Day',                 startDate: new Date('2024-11-05'), endDate: new Date('2024-11-05'), description: 'Polling stations open 6 AM–8 PM local time. Bring valid photo ID in most states.', color: '#DC2626' },
      { name: 'Electoral College Vote',       startDate: new Date('2024-12-17'), endDate: new Date('2024-12-17'), description: 'State electors cast their votes for President.',                                    color: '#D97706' },
      { name: 'Congressional Certification',  startDate: new Date('2025-01-06'), endDate: new Date('2025-01-06'), description: 'Congress certifies the Electoral College results.',                                 color: '#65A30D' },
      { name: 'Inauguration',                 startDate: new Date('2025-01-20'), endDate: new Date('2025-01-20'), description: 'New President is sworn into office.',                                              color: '#0891B2' },
    ],
  },
  {
    title:               'Indian General Election 2024 (18th Lok Sabha)',
    country:             'India',
    state:               null,
    electionType:        'general',
    date:                new Date('2024-06-04'),
    registrationDeadline: new Date('2024-03-08'),
    description:         'Elections to the 18th Lok Sabha held in 7 phases across all 543 constituencies. The largest democratic exercise in human history.',
    officialWebsite:     'https://eci.gov.in',
    votingSystem:        'First-Past-The-Post (FPTP)',
    isFeatured:          true,
    isActive:            true,
    tags:                ['parliamentary', 'lok-sabha', 'asia'],
    phases: [
      { name: 'Phase 1 Voting',    startDate: new Date('2024-04-19'), endDate: new Date('2024-04-19'), description: '102 constituencies across 21 states/UTs.',  color: '#4F46E5' },
      { name: 'Phase 2 Voting',    startDate: new Date('2024-04-26'), endDate: new Date('2024-04-26'), description: '89 constituencies.',                         color: '#7C3AED' },
      { name: 'Phase 3 Voting',    startDate: new Date('2024-05-07'), endDate: new Date('2024-05-07'), description: '94 constituencies.',                         color: '#DB2777' },
      { name: 'Phase 4 Voting',    startDate: new Date('2024-05-13'), endDate: new Date('2024-05-13'), description: '96 constituencies.',                         color: '#DC2626' },
      { name: 'Phase 5 Voting',    startDate: new Date('2024-05-20'), endDate: new Date('2024-05-20'), description: '49 constituencies.',                         color: '#D97706' },
      { name: 'Phase 6 Voting',    startDate: new Date('2024-05-25'), endDate: new Date('2024-05-25'), description: '58 constituencies.',                         color: '#65A30D' },
      { name: 'Phase 7 Voting',    startDate: new Date('2024-06-01'), endDate: new Date('2024-06-01'), description: '57 constituencies.',                         color: '#0891B2' },
      { name: 'Result Counting',   startDate: new Date('2024-06-04'), endDate: new Date('2024-06-04'), description: 'EVM counting and results announced.',        color: '#6B7280' },
    ],
  },
  {
    title:               'United Kingdom General Election 2024',
    country:             'United Kingdom',
    state:               null,
    electionType:        'general',
    date:                new Date('2024-07-04'),
    registrationDeadline: new Date('2024-06-18'),
    description:         'General election to elect 650 Members of Parliament to the House of Commons. Resulted in a Labour Party landslide victory.',
    officialWebsite:     'https://www.electoralcommission.org.uk',
    votingSystem:        'First-Past-The-Post (FPTP)',
    isFeatured:          true,
    isActive:            true,
    tags:                ['parliamentary', 'westminster', 'europe'],
    phases: [
      { name: 'Parliament Dissolution',  startDate: new Date('2024-05-22'), endDate: new Date('2024-05-22'), description: 'Parliament dissolved; formal campaign begins.',            color: '#4F46E5' },
      { name: 'Candidate Nominations',   startDate: new Date('2024-05-22'), endDate: new Date('2024-06-07'), description: 'Candidates submit nomination papers.',                     color: '#7C3AED' },
      { name: 'Voter Registration',      startDate: new Date('2024-05-22'), endDate: new Date('2024-06-18'), description: 'Last day to register: June 18, 2024.',                    color: '#DB2777' },
      { name: 'Postal Voting',           startDate: new Date('2024-06-20'), endDate: new Date('2024-07-04'), description: 'Postal ballot papers issued and must be returned by 10PM.', color: '#DC2626' },
      { name: 'Election Day',            startDate: new Date('2024-07-04'), endDate: new Date('2024-07-04'), description: 'Polling stations open 7 AM–10 PM.',                       color: '#D97706' },
    ],
  },
  {
    title:               'European Parliament Elections 2024',
    country:             'European Union',
    state:               null,
    electionType:        'general',
    date:                new Date('2024-06-09'),
    registrationDeadline: null,
    description:         'Elections to the 10th European Parliament held across 27 EU member states over 4 days (June 6–9). 720 MEPs elected.',
    officialWebsite:     'https://www.europarl.europa.eu/elections',
    votingSystem:        'Proportional Representation (varies by member state)',
    isFeatured:          true,
    isActive:            true,
    tags:                ['european', 'supranational', 'europe', 'proportional'],
    phases: [
      { name: 'Voting Period (Netherlands)', startDate: new Date('2024-06-06'), endDate: new Date('2024-06-06'), description: 'Netherlands votes first.',                      color: '#4F46E5' },
      { name: 'Voting Period (Ireland/Czech)', startDate: new Date('2024-06-07'), endDate: new Date('2024-06-07'), description: 'Ireland and Czech Republic vote.',           color: '#7C3AED' },
      { name: 'Voting Period (Latvia/Malta/Slovakia)', startDate: new Date('2024-06-08'), endDate: new Date('2024-06-08'), description: 'Three more member states vote.',    color: '#DB2777' },
      { name: 'Main Voting Day',              startDate: new Date('2024-06-09'), endDate: new Date('2024-06-09'), description: 'Majority of EU member states vote.',          color: '#DC2626' },
      { name: 'Results & Seat Allocation',    startDate: new Date('2024-06-09'), endDate: new Date('2024-06-10'), description: 'Results announced after polls close in all member states.', color: '#D97706' },
    ],
  },
  {
    title:               'French Legislative Election 2024',
    country:             'France',
    state:               null,
    electionType:        'general',
    date:                new Date('2024-07-07'),
    registrationDeadline: new Date('2024-06-14'),
    description:         'Snap legislative elections called by President Macron after EU Parliament results. Two-round system to elect 577 National Assembly deputies.',
    officialWebsite:     'https://www.elections.interieur.gouv.fr',
    votingSystem:        'Two-Round System (Scrutin uninominal majoritaire à deux tours)',
    isFeatured:          false,
    isActive:            true,
    tags:                ['legislative', 'snap-election', 'europe', 'two-round'],
    phases: [
      { name: 'First Round',  startDate: new Date('2024-06-30'), endDate: new Date('2024-06-30'), description: 'First round; candidates winning 50%+ of registered voters elected outright.', color: '#4F46E5' },
      { name: 'Second Round', startDate: new Date('2024-07-07'), endDate: new Date('2024-07-07'), description: 'Run-off between top candidates from first round.',                           color: '#DC2626' },
    ],
  },
  {
    title:               'German Federal Election 2025',
    country:             'Germany',
    state:               null,
    electionType:        'general',
    date:                new Date('2025-02-23'),
    registrationDeadline: null,
    description:         'Early federal election (Bundestagswahl) to elect 630 Members of the Bundestag following the collapse of the coalition government.',
    officialWebsite:     'https://www.bundeswahlleiter.de',
    votingSystem:        'Mixed-Member Proportional Representation (Personalisierte Verhältniswahl)',
    isFeatured:          false,
    isActive:            true,
    tags:                ['federal', 'bundestag', 'europe', 'mixed-member'],
    phases: [
      { name: 'Campaign Period',       startDate: new Date('2024-12-27'), endDate: new Date('2025-02-21'), description: 'Official campaign period.', color: '#4F46E5' },
      { name: 'Postal Voting Opens',   startDate: new Date('2025-01-15'), endDate: new Date('2025-02-23'), description: 'Postal vote applications and returns.', color: '#7C3AED' },
      { name: 'Election Day',          startDate: new Date('2025-02-23'), endDate: new Date('2025-02-23'), description: 'Polls open 8 AM–6 PM.',               color: '#DC2626' },
    ],
  },
  {
    title:               'Canadian Federal Election 2025',
    country:             'Canada',
    state:               null,
    electionType:        'general',
    date:                new Date('2025-04-28'),
    registrationDeadline: new Date('2025-04-22'),
    description:         'Federal election to elect 343 Members of Parliament to the House of Commons. Canada uses FPTP in single-member constituencies.',
    officialWebsite:     'https://www.elections.ca',
    votingSystem:        'First-Past-The-Post (FPTP)',
    isFeatured:          true,
    isActive:            true,
    tags:                ['federal', 'parliament', 'north-america'],
    phases: [
      { name: 'Writ of Election',     startDate: new Date('2025-03-23'), endDate: new Date('2025-03-23'), description: 'Governor General issues the election writ.', color: '#4F46E5' },
      { name: 'Voter Registration',   startDate: new Date('2025-03-23'), endDate: new Date('2025-04-22'), description: 'Update voter registration at elections.ca.',  color: '#7C3AED' },
      { name: 'Advance Polling',      startDate: new Date('2025-04-18'), endDate: new Date('2025-04-21'), description: 'Vote early at advance polling stations.',    color: '#DB2777' },
      { name: 'Election Day',         startDate: new Date('2025-04-28'), endDate: new Date('2025-04-28'), description: 'Polls open 9.5 hours in each time zone.',    color: '#DC2626' },
    ],
  },
  {
    title:               'Australian Federal Election 2025',
    country:             'Australia',
    state:               null,
    electionType:        'general',
    date:                new Date('2025-05-03'),
    registrationDeadline: new Date('2025-04-09'),
    description:         'Federal election to elect all 151 members of the House of Representatives and 40 of the 76 Senators. Voting is compulsory in Australia.',
    officialWebsite:     'https://www.aec.gov.au',
    votingSystem:        'Preferential Voting (Instant-Runoff) for House; Single Transferable Vote for Senate',
    isFeatured:          true,
    isActive:            true,
    tags:                ['federal', 'preferential', 'compulsory', 'oceania'],
    phases: [
      { name: 'Voter Enrolment',   startDate: new Date('2025-03-01'), endDate: new Date('2025-04-09'), description: 'Check and update electoral roll. Enrolment is compulsory.', color: '#4F46E5' },
      { name: 'Early Voting',      startDate: new Date('2025-04-22'), endDate: new Date('2025-05-02'), description: 'Pre-poll voting centres open across Australia.',             color: '#7C3AED' },
      { name: 'Postal Voting',     startDate: new Date('2025-04-07'), endDate: new Date('2025-05-16'), description: 'Apply for a postal vote; must be returned by May 16.',       color: '#DB2777' },
      { name: 'Election Day',      startDate: new Date('2025-05-03'), endDate: new Date('2025-05-03'), description: 'Polling open 8 AM–6 PM. Attendance is compulsory.',          color: '#DC2626' },
    ],
  },
  {
    title:               'South African General Election 2024',
    country:             'South Africa',
    state:               null,
    electionType:        'general',
    date:                new Date('2024-05-29'),
    registrationDeadline: new Date('2024-02-11'),
    description:         'Sixth post-apartheid general election. Citizens voted for the National Assembly and provincial legislatures. First election resulting in a hung parliament since 1994.',
    officialWebsite:     'https://www.elections.org.za',
    votingSystem:        'Closed List Proportional Representation',
    isFeatured:          false,
    isActive:            true,
    tags:                ['parliamentary', 'proportional', 'africa'],
  },
  {
    title:               'Indonesian Presidential Election 2024',
    country:             'Indonesia',
    state:               null,
    electionType:        'general',
    date:                new Date('2024-02-14'),
    registrationDeadline: null,
    description:         'Presidential and legislative elections held simultaneously. World\'s largest single-day democratic election. Prabowo Subianto elected president.',
    officialWebsite:     'https://www.kpu.go.id',
    votingSystem:        'Two-Round System (Presidential); Proportional Representation (Legislative)',
    isFeatured:          false,
    isActive:            true,
    tags:                ['presidential', 'asia', 'simultaneous'],
  },
  {
    title:               'Mexico Presidential Election 2024',
    country:             'Mexico',
    state:               null,
    electionType:        'general',
    date:                new Date('2024-06-02'),
    registrationDeadline: null,
    description:         'Presidential and congressional elections. Claudia Sheinbaum elected as Mexico\'s first female president.',
    officialWebsite:     'https://www.ine.mx',
    votingSystem:        'First-Past-The-Post (Presidential); Mixed (Congressional)',
    isFeatured:          false,
    isActive:            true,
    tags:                ['presidential', 'north-america', 'historic'],
  },
  {
    title:               'Japan House of Representatives Election 2024',
    country:             'Japan',
    state:               null,
    electionType:        'general',
    date:                new Date('2024-10-27'),
    registrationDeadline: null,
    description:         'Snap election called by PM Ishiba. Citizens elect 465 members of the House of Representatives (Shūgiin).',
    officialWebsite:     'https://www.soumu.go.jp',
    votingSystem:        'Parallel Voting (Mixed-Member Majoritarian)',
    isFeatured:          false,
    isActive:            true,
    tags:                ['parliamentary', 'asia', 'snap-election'],
  },
  {
    title:               'Brazil Municipal Elections 2024',
    country:             'Brazil',
    state:               null,
    electionType:        'local',
    date:                new Date('2024-10-06'),
    registrationDeadline: null,
    description:         'Elections for mayors (prefeitos) and city council members (vereadores) across all 5,570 Brazilian municipalities. First round; runoffs on October 27.',
    officialWebsite:     'https://www.tse.jus.br',
    votingSystem:        'Two-Round System (Mayors); Proportional (Council)',
    isFeatured:          false,
    isActive:            true,
    tags:                ['municipal', 'local', 'south-america'],
  },
  {
    title:               'New Zealand General Election 2026',
    country:             'New Zealand',
    state:               null,
    electionType:        'general',
    date:                new Date('2026-09-19'),
    registrationDeadline: null,
    description:         'Next scheduled New Zealand general election to elect 120 Members of Parliament under the Mixed-Member Proportional system.',
    officialWebsite:     'https://www.elections.nz',
    votingSystem:        'Mixed-Member Proportional (MMP)',
    isFeatured:          false,
    isActive:            true,
    tags:                ['parliamentary', 'mmp', 'oceania'],
  },
  {
    title:               'Ireland General Election 2024',
    country:             'Ireland',
    state:               null,
    electionType:        'general',
    date:                new Date('2024-11-29'),
    registrationDeadline: new Date('2024-11-14'),
    description:         'General election to the 34th Dáil. Citizens elect 174 Teachta Dála (TDs) using the Single Transferable Vote proportional system.',
    officialWebsite:     'https://www.electoralcommission.ie',
    votingSystem:        'Single Transferable Vote (STV) Proportional Representation',
    isFeatured:          false,
    isActive:            true,
    tags:                ['parliamentary', 'stv', 'proportional', 'europe'],
  },
];

// ─────────────────────────────────────────────────────────────────────────────
// Admin User Seed
// ─────────────────────────────────────────────────────────────────────────────

const adminUser = {
  email:       'admin@electaguide.dev',
  password:    'Admin@ElectaGuide2024!',
  name:        'ElectaGuide Admin',
  role:        'admin',
  isVerified:  true,
  isActive:    true,
  preferences: { country: 'United States', language: 'en', theme: 'dark', notifications: true },
};

// ─────────────────────────────────────────────────────────────────────────────
// Seed Runner
// ─────────────────────────────────────────────────────────────────────────────

async function seed() {
  try {
    await mongoose.connect(process.env.MONGODB_URI, {
      serverSelectionTimeoutMS: 10_000,
    });
    logger.info('✅ Connected to MongoDB');

    // ── Clear existing data ────────────────────────────────────────────────
    const [electionDel, userDel] = await Promise.all([
      Election.deleteMany({}),
      User.deleteMany({ role: { $ne: 'admin' } }), // Keep non-seed admins
    ]);
    logger.info(`🗑️  Cleared ${electionDel.deletedCount} elections, ${userDel.deletedCount} users`);

    // ── Seed elections ─────────────────────────────────────────────────────
    const seededElections = await Election.insertMany(elections);
    logger.info(`🗳️  Seeded ${seededElections.length} elections`);

    // ── Upsert admin user ──────────────────────────────────────────────────
    const existingAdmin = await User.findOne({ email: adminUser.email });
    if (existingAdmin) {
      logger.info(`👤 Admin user already exists: ${adminUser.email}`);
    } else {
      await User.create(adminUser);
      logger.info(`👤 Admin user created: ${adminUser.email}`);
    }

    // ── Print summary ──────────────────────────────────────────────────────
    console.log('\n═══════════════════════════════════════════');
    console.log('✅  ElectaGuide Seed Complete');
    console.log(`   Elections: ${seededElections.length}`);
    console.log(`   Admin email: ${adminUser.email}`);
    console.log(`   Admin password: ${adminUser.password}`);
    console.log('   ⚠️  Change the admin password in production!');
    console.log('═══════════════════════════════════════════\n');

    process.exit(0);
  } catch (err) {
    logger.error('❌ Seed failed:', err);
    process.exit(1);
  }
}

seed();
