/*
  RK NOTES CONTENT
  This is sample content for the first visual prototype.
  Later, we will move this data into Supabase so you can manage it
  from a private admin dashboard without editing code.

  Replace each example URL with your real Blogspot / Telegram / other URL.
*/
window.RK_NOTES_DATA = [
  {
    id: "ssc10",
    name: "Class 10",
    subtitle: "SSC · Maharashtra State Board",
    icon: "10",
    subjects: [
      {
        id: "science1",
        name: "Science 1",
        chapters: [
          {
            id: "gravitation",
            name: "Gravitation",
            resources: [
              { type: "Chapterwise Notes", title: "Gravitation — Notes", url: "https://example.com/replace-this-link" },
              { type: "Exercise Solutions", title: "Gravitation — Exercise Solutions", url: "https://example.com/replace-this-link" },
              { type: "PYQ", title: "Gravitation — Previous Year Questions", url: "https://example.com/replace-this-link" }
            ]
          }
        ]
      }
    ]
  },
  {
    id: "hsc11",
    name: "Class 11",
    subtitle: "HSC · Maharashtra State Board",
    icon: "11",
    subjects: [
      { id: "physics11", name: "Physics", chapters: [] },
      { id: "chemistry11", name: "Chemistry", chapters: [] },
      { id: "biology11", name: "Biology", chapters: [] },
      { id: "maths11", name: "Mathematics", chapters: [] }
    ]
  },
  {
    id: "hsc12",
    name: "Class 12",
    subtitle: "HSC · Maharashtra State Board",
    icon: "12",
    subjects: [
      {
        id: "physics12",
        name: "Physics",
        chapters: [
          {
            id: "units-measurements",
            name: "Units and Measurements",
            resources: [
              { type: "Chapterwise Notes", title: "Units and Measurements — Notes", url: "https://example.com/replace-this-link" },
              { type: "Exercise Solutions", title: "Units and Measurements — Exercise Solutions", url: "https://example.com/replace-this-link" },
              { type: "PYQ", title: "Units and Measurements — PYQs", url: "https://example.com/replace-this-link" },
              { type: "TYQ", title: "Units and Measurements — Topicwise Questions", url: "https://example.com/replace-this-link" },
              { type: "Previous Year Papers", title: "Physics Previous Year Question Papers", url: "https://example.com/replace-this-link" },
              { type: "Important Questions", title: "Units and Measurements — Important Questions", url: "https://example.com/replace-this-link" },
              { type: "Short Notes", title: "Units and Measurements — Short Notes", url: "https://example.com/replace-this-link" }
            ]
          }
        ]
      },
      { id: "chemistry12", name: "Chemistry", chapters: [] },
      { id: "biology12", name: "Biology", chapters: [] },
      { id: "maths12", name: "Mathematics", chapters: [] }
    ]
  }
];
