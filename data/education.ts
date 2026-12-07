export interface EducationCertificate {
  title: string;
  issuer: string;
  issued?: string;
  credentialId?: string;
  image: string;
}

export interface EducationItem {
  schoolName: string;
  subHeader: string;
  duration: string;
  grade?: string;
  desc?: string;
  descBullets?: string[];
  certificates?: EducationCertificate[];
}

export const education: EducationItem[] = [
  {
    schoolName: "Noida Institute of Engineering and Technology",
    subHeader: "Bachelor of Technology (B.Tech) in Artificial Intelligence",
    duration: "2022 - 2025 | Noida, Uttar Pradesh",
    grade: "CGPA: 7.6/10",
    desc: "",
    descBullets: [],
  },
  {
    schoolName: "HCL GUVI",
    subHeader: "Artificial Intelligence And Machine Learning Program (5 Months)",
    duration: "Nov 2025 - Jul 2026 | Issued: May 18, 2026",
    grade: "AIML Certificate",
    desc: "",
    descBullets: [
      "Learned Python, Pandas, NumPy, and Scikit-learn; practised data cleaning, EDA, feature engineering, regression, classification, K-Means, DBSCAN, and PCA.",
      "Evaluated models with Accuracy, Precision, Recall, F1-Score, and ROC-AUC; built Streamlit ML apps and deployed them on AWS.",
    ],
    certificates: [
      {
        title: "Artificial Intelligence And Machine Learning Program",
        issuer: "GUVI | HCL (IITM Incubated)",
        issued: "May 18, 2026",
        image: "/img/certificates/hcl-guvi-aiml.jpg",
      },
    ],
  },
  {
    schoolName: "Apna College",
    subHeader: "Delta — Full Stack Web Development",
    duration: "Full Stack Development Certificate",
    grade: "Certificate",
    desc: "",
    descBullets: [
      "Completed Full Stack Web Development covering HTML, CSS, JavaScript, React, Node.js, and MongoDB.",
      "Shortlisted for the React/Next.js Trainee Program from 200+ applicants; built AI/ML and Full Stack applications impacting 1,000+ users collectively.",
    ],
    certificates: [
      {
        title: "Delta (Full Stack Web Development)",
        issuer: "Apna College",
        credentialId: "68570a6a5e7147ce1f0902f4",
        image: "/img/certificates/apna-college-delta.jpg",
      },
    ],
  },
  {
    schoolName: "Other Certifications",
    subHeader: "upGrad | Simplilearn SkillUP | Coursera",
    duration: "Sep 2025",
    grade: "Certifications",
    desc: "",
    descBullets: [
      "Introduction to Generative AI — upGrad (Issued: 22 September, 2025).",
      "Machine Learning Using Python — Simplilearn SkillUP (Issued: 22nd September 2025).",
      "Machine Learning Specialization — Coursera.",
    ],
    certificates: [
      {
        title: "Introduction to Generative AI",
        issuer: "upGrad",
        issued: "22 Sep 2025",
        credentialId: "N5HMwzIw4LHjKdk0",
        image: "/img/certificates/upgrad-generative-ai.png",
      },
      {
        title: "Machine Learning Using Python",
        issuer: "Simplilearn SkillUP",
        issued: "22 Sep 2025",
        image: "/img/certificates/simplilearn-ml-python.jpg",
      },
    ],
  },
];
