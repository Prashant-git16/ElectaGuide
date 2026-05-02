/**
 * ElectaGuide — Backend Elections Static Data
 * Loaded by the elections controller when no DB record is present.
 * @module data/electionsData
 */

'use strict';

module.exports = {
  elections: [
    {
      id:          'us-2024-presidential',
      country:     'United States',
      countryCode: 'US',
      title:       '2024 U.S. Presidential Election',
      date:        '2024-11-05',
      type:        'Presidential',
      description: 'General election to elect the 47th President of the United States.',
      officialUrl: 'https://www.usa.gov/election',
    },
    {
      id:          'india-2024-general',
      country:     'India',
      countryCode: 'IN',
      title:       '2024 Indian General Election',
      date:        '2024-04-19',
      type:        'Parliamentary',
      description: '18th Lok Sabha elections held in 7 phases across India.',
      officialUrl: 'https://eci.gov.in',
    },
    {
      id:          'uk-2024-general',
      country:     'United Kingdom',
      countryCode: 'GB',
      title:       '2024 UK General Election',
      date:        '2024-07-04',
      type:        'Parliamentary',
      description: 'General election to elect Members of Parliament to the House of Commons.',
      officialUrl: 'https://www.electoralcommission.org.uk',
    },
    {
      id:          'eu-2024-parliament',
      country:     'European Union',
      countryCode: 'EU',
      title:       '2024 European Parliament Elections',
      date:        '2024-06-06',
      type:        'Parliamentary',
      description: 'Elections to the European Parliament held across 27 EU member states.',
      officialUrl: 'https://www.europarl.europa.eu',
    },
  ],

  timelines: {
    'united states': [
      { phase: 'Voter Registration Deadline', date: '~30 days before Election Day', description: 'Varies by state. Some states allow same-day registration.' },
      { phase: 'Early Voting Period', date: '15–45 days before Election Day', description: 'In-person early voting available in most states.' },
      { phase: 'Mail-In / Absentee Ballot Request', date: 'Up to 7 days before Election Day', description: 'Request deadline varies by state.' },
      { phase: 'Election Day', date: 'First Tuesday after first Monday in November', description: 'Polling stations open 6 AM – 7 PM local time.' },
      { phase: 'Electoral College Vote', date: 'First Tuesday after second Wednesday in December', description: 'Electors cast votes for President and Vice President.' },
      { phase: 'Inauguration', date: 'January 20', description: 'New President is sworn into office.' },
    ],
    india: [
      { phase: 'Election Commission Announcement', date: 'Several months before voting', description: 'ECI announces schedule and Model Code of Conduct begins.' },
      { phase: 'Voter List Revision', date: 'Before announcement', description: 'Voters can check and update the electoral roll.' },
      { phase: 'Nomination Filing', date: '14 days before voting', description: 'Candidates submit nomination papers to Returning Officers.' },
      { phase: 'Campaigning Period', date: 'Ends 48 hours before polling', description: 'Parties and candidates campaign across constituencies.' },
      { phase: 'Polling Day', date: 'As per ECI schedule (multi-phase)', description: 'Voting held across constituencies in multiple phases.' },
      { phase: 'Counting Day', date: 'After all phases complete', description: 'Electronic Voting Machine results counted and announced.' },
    ],
  },
};
