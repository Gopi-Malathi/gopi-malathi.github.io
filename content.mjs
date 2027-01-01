// All the words on the site live in this file.
// After changing it, run:  node build.mjs
// Text in [square brackets](https://...) becomes a link.

export const person = {
  name: 'Gopi Malathi',
  fullName: 'Gopinath (Gopi) Gnanakumar Malathi',
  url: 'https://gopi-malathi.github.io',
  email: 'gg2950@nyu.edu',
  place: 'New York, NY',
  cv: 'https://gopi-malathi.github.io/files/CV_Gopinath%20Gnanakumar%20Malathi.pdf',
  statement: 'I’m interested in how we make maps of the world and how GeoAI is changing that process.',
  role: 'PhD Candidate at NYU Tandon School of Engineering, working with [Dr. Graham Dove](https://engineering.nyu.edu/faculty/graham-dove)',
  links: [
    ['Google Scholar', 'https://scholar.google.com/citations?user=aogMhOoAAAAJ&hl=en'],
    ['ORCID', 'https://orcid.org/0009-0009-4429-3021'],
    ['GitHub', 'https://github.com/Gopi-Malathi'],
    ['LinkedIn', 'https://www.linkedin.com/in/gopinathgm']
  ]
};

export const sections = [
  { id: 'about', title: 'About', text: [
    'I investigate how individuals and communities interact with geospatial technologies to make maps, and how GeoAI might be reshaping their interactions with these technologies, their collaborative dynamics, and the geographic information they produce.',
    'I work in the [Department of Technology Management & Innovation](https://engineering.nyu.edu/academics/departments/technology-management-and-innovation), at the intersection of Computer-Supported Collaborative Work (CSCW), Human-AI Interaction (HAI), and Geographic Information Science (GIScience). Through my research, I aim to produce empirical evidence that might inform the responsible design and integration of GeoAI systems.'
  ] },
  { id: 'before', title: 'Before the PhD', text: [
    'I spent 6+ years in urban strategy consulting and community development. I used geospatial analytics to support public, private, and nonprofit clients and partners across the Northeast US, on projects ranging from renewable energy and infrastructure planning to environmental justice and economic development.'
  ] },
  { id: 'community', title: 'Community', text: ['AI & OSM Birds of a Feather, workshop at State of the Map US, 2026.'] }
];

// id      which territory and drawing style the project uses. Do not change.
// slug    the page address: /projects/<slug>/
// text    the abstract. Leave it as [] and the page says an abstract is on the way.
// style   the caption under the map, explaining how it is drawn
export const projects = [
  { id: 'ai', slug: 'ai-assisted-mapping',
    title: 'Contributor responses to AI-assisted mapping',
    question: 'How do mappers respond when AI starts drawing the map?',
    kind: 'Ongoing study',
    text: [
      'A mixed-methods empirical study exploring OSM contributors’ responses to the introduction and use of AI-assisted mapping, tagging, and validation tools.',
      'This study aims to offer implications for the design and deployment of AI-assisted mapping tools in OSM, and for human-AI collaboration in crowdsourcing environments where participation carries epistemic value beyond just task completion.'
    ],
    style: 'Dashed outlines are simulated AI suggestions over real buildings.' },

  { id: 'text', slug: 'geoparsing-civic-texts',
    title: 'Geoparsing civic texts with LLMs',
    question: 'Can a language model find the place a sentence describes?',
    kind: 'Ongoing study',
    text: [
      'An empirical study evaluating the capabilities of LLMs to geoparse and geocode complex natural language spatial references within civic texts, such as community needs assessments and city council resolutions.',
      'It will also explore how inference-time interventions and Human-in-the-Loop (HITL) approaches can leverage human geospatial reasoning to fine-tune LLMs for these tasks.'
    ],
    style: 'Streets are drawn only with their names.' },

  { id: 'rules', slug: 'bending-the-rules',
    title: 'From the Fear of “adding noise to the data” to the confidence to “bend the rules”',
    subtitle: 'Contributor interactions with mapping conventions shape participation and data quality in OpenStreetMap',
    question: 'When do mappers follow the rules, and when do they bend them?',
    kind: 'GeoJournal, 2026',
    text: [],
    links: [['Read the publication', 'https://link.springer.com/article/10.1007/s10708-026-11641-4'], ['Read the preprint', 'https://drive.google.com/file/d/17DaRDRYZ9ZMmP1WJQlo2ya78_2UVG9Gi/view']],
    style: 'Every building is an outline, except those revised three or more times, which are solid.' },

  { id: 'coast', slug: 'coastal-commons',
    title: 'Democratizing State-Led Land Use Mapping',
    subtitle: 'To Empower the Indigenous Use of Coastal Commons by Fishing Communities in Chennai, India',
    question: 'Who gets to map the coastal commons?',
    kind: 'Pratt Institute, 2021',
    text: [],
    links: [['Read the publication', 'https://www.proquest.com/docview/2624656319']],
    style: 'The water is drawn in detail and the city is left quiet. This is Brooklyn’s shore, not Chennai’s.' },

  { id: 'quality', slug: 'good-quality-data',
    title: 'What is “Good” Quality OSM Data?',
    subtitle: 'Exploring Perspectives and Approaches of Individual Contributors',
    question: 'What does “good” map data mean to the people who make it?',
    kind: 'Poster, State of the Map US 2025',
    text: [],
    links: [['View the poster', 'https://drive.google.com/file/d/11mHXqaDl85kHD73Kx-4e8gyz8Kzi_v3h/view?usp=sharing']],
    style: 'Darker buildings have been revised more often. More revisions do not always mean better data.' },

  { id: 'social', slug: 'social-life-of-osm-data',
    title: 'The Social Life of OSM Data',
    question: 'What social life does map data lead?',
    kind: 'Talk, State of the Map US 2026',
    text: [],
    style: 'Each dot is a building. Lines join neighbors last edited in the same month.' },

  { id: 'speed', slug: 'mapping-at-the-speed-of-ai',
    title: 'Mapping at the Speed of AI',
    subtitle: 'Balancing Efficiency, Agency, and Engagement in OSM',
    question: 'What is gained, and what is given up, when mapping speeds up?',
    kind: 'Poster, State of the Map US 2026',
    text: [],
    style: 'Only movement is drawn. The bigger the road, the longer the stroke.' }
];

export const ui = {
  hint: 'One Brooklyn, mapped seven ways. Each is a project.',
  pending: 'An abstract for this project is on the way.'
};
