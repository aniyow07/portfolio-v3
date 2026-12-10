// The About stop: who Sai is, in facts. Taken from the published resume.

export const about = {
  bio: 'I like building ML projects end to end: fine-tuning and evaluating models, putting together agent pipelines, and making small tools I use myself.',
  education: {
    school: 'KJ Somaiya School of Engineering, Mumbai',
    degree: 'B.Tech in Artificial Intelligence and Data Science',
    years: '2023 to 2027',
    grade: 'CGPA 9.27 / 10',
  },
  experience: {
    role: 'Data Science Intern',
    place: 'Paradise Group Builders & Developers, Mumbai',
    dates: 'May to July 2026',
    points: [
      'Cleaned and analysed more than 25,000 construction project records with SQL and Pandas.',
      'Built 25 features and compared four models for delay risk, reaching an F1 score of 0.88.',
      'Cut the error of completion-time forecasts by 38%, from 9.4 to 5.8 days.',
    ],
  },
  achievements: [
    'Amazon ML Challenge 2026, top 2% of 89K teams',
    'Codeforces Specialist',
  ],
  skills: [
    { group: 'LLMs and agents', items: 'Multi-agent pipelines, fine-tuning and distillation, LLM evaluation, Gemini API' },
    { group: 'Training and serving', items: 'PyTorch, Hugging Face PEFT and TRL, QLoRA, Unsloth, vLLM, llama.cpp, Ollama' },
    { group: 'ML and data', items: 'scikit-learn, XGBoost, Pandas, NumPy, SQLite' },
    { group: 'Languages', items: 'Python, SQL, Rust, C++, TypeScript, Java' },
    { group: 'Cloud', items: 'Google Cloud (Vertex AI, Compute Engine, Cloud Storage)' },
  ],
};
