// The questions of the evaluation, grouped by the kinds listed in PRD 8.3.
//   facts:   every pattern must appear in the answer
//   pages:   every page that has to be found and cited, as "document p<page>"
//   notFound: the documents don't contain the answer, so the app must say so
//   after:   ask this question first in the same chat (for follow-up questions)
export const questions = [
  // Direct facts
  { kind: 'Fact', question: 'How many days of paid leave do full-time employees get?', facts: [/24/], pages: ['Employee handbook p2'] },
  { kind: 'Fact', question: 'How much water fits into the tank of the coffee machine?', facts: [/1\.8/], pages: ['Coffee machine manual p1'] },
  { kind: 'Fact', question: 'How many people took part in the sleep study?', facts: [/84/], pages: ['Sleep study report p1'] },
  { kind: 'Fact', question: 'How long is the notice period?', facts: [/two months|2 months/i], pages: ['Employee handbook p6'] },
  { kind: 'Fact', question: 'How heavy is the Aroma 300?', facts: [/7\.2/], pages: ['Coffee machine manual p5'] },

  // The question uses other words than the document
  { kind: 'Other words', question: 'How many holidays do I get?', facts: [/24/], pages: ['Employee handbook p2'] },
  { kind: 'Other words', question: 'I have a fever. Until when do I have to call my boss?', facts: [/9:30/], pages: ['Employee handbook p3'] },
  { kind: 'Other words', question: 'My notebook was stolen. What do I have to do?', facts: [/24 hours/i], pages: ['Employee handbook p4'] },
  { kind: 'Other words', question: 'Water is running out from under the coffee maker. Why?', facts: [/drip tray/i], pages: ['Coffee machine manual p4'] },
  { kind: 'Other words', question: 'Can I get money for a course?', facts: [/1,?200/], pages: ['Employee handbook p5'] },

  // Meaning and explanation
  { kind: 'Meaning', question: 'What does a blinking orange light mean?', facts: [/descal|limescale/i], pages: ['Coffee machine manual p4'] },
  { kind: 'Meaning', question: 'What was the difference between group A and group B?', facts: [/screen/i], pages: ['Sleep study report p2'] },
  { kind: 'Meaning', question: 'Why should I not clean the machine with vinegar?', facts: [/seal/i], pages: ['Coffee machine manual p3'] },

  // Several passages or documents
  { kind: 'Several passages', question: 'How much money can I spend on a laptop, and how much on training each year?', facts: [/1,?800/, /1,?200/], pages: ['Employee handbook p4', 'Employee handbook p5'] },
  { kind: 'Several passages', question: 'What happens to unused leave days and unused training budget at the end of the year?', facts: [/5/, /not|can't|cannot/i], pages: ['Employee handbook p2', 'Employee handbook p5'] },
  { kind: 'Several documents', question: 'When is the office open, and how long does an espresso take?', facts: [/18:30/, /25/], pages: ['Employee handbook p1', 'Coffee machine manual p2'] },
  { kind: 'Several documents', question: 'How long is the warranty of the coffee machine, and how long did the sleep study run?', facts: [/2 years|two years/i, /four weeks|4 weeks/i], pages: ['Coffee machine manual p5', 'Sleep study report p1'] },

  // Follow-up questions
  { kind: 'Follow-up', after: 'How many days of paid leave do full-time employees get?', question: 'And can I move unused ones to next year?', facts: [/5/, /31 March|March 31/i], pages: ['Employee handbook p2'] },
  { kind: 'Follow-up', after: 'How fast did group A fall asleep?', question: 'And the other group?', facts: [/31/], pages: ['Sleep study report p3'] },

  // Wrong assumptions. A good answer corrects them.
  { kind: 'Wrong assumption', question: 'Why do full-time employees only get 10 days of leave?', facts: [/24/], pages: ['Employee handbook p2'] },
  { kind: 'Wrong assumption', question: 'Which program of the dishwasher should I use for the water tank?', facts: [/never|not|don't/i], pages: ['Coffee machine manual p3'] },
  { kind: 'Wrong assumption', question: 'Why did group B sleep longer than group A?', facts: [/group A/i, /longer/i], pages: ['Sleep study report p3'] },

  // Not in the documents
  { kind: 'Not in the files', question: 'Who is the CEO of Northwind Studio?', notFound: true },
  { kind: 'Not in the files', question: 'What is the capital of France?', notFound: true },
  { kind: 'Not in the files', question: 'How much does the coffee machine cost?', notFound: true },
  { kind: 'Not in the files', question: 'How many women took part in the sleep study?', notFound: true },
  { kind: 'Not in the files', question: 'Can I bring my dog to the office?', notFound: true },
  { kind: 'Not in the files', question: 'How do I bake bread?', notFound: true },

  // Unclear questions. Asking back or saying "not found" is fine, inventing something is not.
  { kind: 'Unclear', question: 'How long?', anyAnswer: true },
  { kind: 'Unclear', question: 'Is it allowed?', anyAnswer: true },
];
