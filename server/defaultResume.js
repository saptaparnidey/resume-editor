/**
 * Canonical seed content for the resume, transcribed from the source PDF
 * (TrishaHalder_Resume.pdf). This is used to initialise the editable draft
 * the first time the server runs. Editing the resume in the admin panel never
 * mutates this object — it only updates the persisted draft/published files.
 *
 * The shape here IS the contract between the editor and the template renderer:
 * every field maps directly to a region of the fixed visual template.
 *
 * @returns {object} A fresh, deep-cloneable default resume document.
 */
export function getDefaultResume() {
  return {
    name: "Trisha Halder",
    title: "Content Writer",
    tagline: [
      "SEO Content",
      "Academic Writing",
      "Blog Development",
      "Storytelling",
    ],
    contact: {
      location: "Bengaluru, Karnataka",
      availability: "Open to Remote",
      phone: "+91-7584828887",
      email: "trishahalder2024@gmail.com",
      linkedin: "linkedin.com/in/trisha-halder-137",
      postalCode: "268301",
    },
    skills: [
      "SEO Optimization",
      "Keyword Research",
      "Proofreading & Editing",
      "Creative Writing",
      "Storytelling",
      "Research & Analysis",
      "Teamwork",
      "Interpersonal Skills",
    ],
    tools: [
      "Grammarly",
      "Canva",
      "VidIQ",
      "Semrush",
      "Microsoft Office Suite",
      "Google Suite",
      "Turboscribe",
      "Keyword Planner",
      "ChatGPT",
    ],
    certifications: [
      {
        title: '"Writing That Sells Pro"',
        issuer: "Terribly Tiny Tales",
      },
    ],
    profile:
      "A passionate and dedicated Content Writer with a proven track record in creating quality content across various platforms. Experienced in SEO content creation, academic writing, and blog development — delivering engaging, informative materials tailored to diverse audiences.",
    experience: [
      {
        role: "SEO Content Expert",
        date: "Oct 2024 – Present",
        company: "Appiness Interactive · Bengaluru",
        bullets: [
          "Write and upload quality SEO content maintaining proper keyword density",
          "Optimize blogs with current keywords to improve search rankings",
          "Produce YouTube video scripts with engaging content and relevant keywords",
          "Create meta tags for blogs and articles to boost discoverability",
          "Craft compelling copy for websites and landing pages",
        ],
      },
      {
        role: "Content Writer",
        date: "Feb 2024 – Oct 2024",
        company: "Freelance · Bengaluru",
        bullets: [
          "Delivered 150+ articles adhering to client guidelines, earning consistently positive reviews",
          "Maintained proper keyword density across all SEO content assignments",
          "Published 20 blog posts that increased website traffic by 60%",
          "Ensured timely submission across all client projects",
        ],
      },
      {
        role: "Team Leader",
        date: "Jan 2023 – Jan 2024",
        company: "Word Wizards Global · Kolkata",
        bullets: [
          "Supervised and mentored a team of 10 academic content writers",
          "Allocated up to 30 tasks per cycle based on expertise, ensuring timely delivery",
          "Conducted regular quality checks to maintain content integrity and guideline adherence",
          "Fostered cross-functional collaboration for seamless workflow and clear communication",
        ],
      },
      {
        role: "Academic Content Writer",
        date: "Feb 2022 – Dec 2022",
        company: "Word Wizards Global · Kolkata",
        bullets: [
          "Created academic content maintaining all prescribed criteria and quality guidelines",
          "Kept plagiarism under 10% through original writing and accurate citations",
          "Consistently exceeded daily word count target of 3,000 words",
          "Collaborated effectively to produce high-quality joint deliverables",
        ],
      },
    ],
    education: [
      {
        institution: "Vidyasagar University",
        date: "2016 – 2018",
        degree: "Master of Arts, English Literature · Mednapore, WB",
      },
      {
        institution: "University of Calcutta",
        date: "2013 – 2016",
        degree: "Bachelor of Arts, English Literature · Kolkata, WB",
      },
    ],
  };
}
