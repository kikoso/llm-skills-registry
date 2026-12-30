import Head from 'next/head';
import Masthead from '../components/Masthead';

export default function Submit() {
  const generateGitHubUrl = (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    const skill = Object.fromEntries(formData);
    skill.tags = skill.tags ? skill.tags.split(',').map(t => t.trim()) : [];
    skill.createdAt = new Date().toISOString();
    
    const filename = `${skill.name.toLowerCase().replace(/\s+/g, '-')}.json`;
    const jsonContent = JSON.stringify(skill, null, 2);
    
    const body = `### Skill Submission\n\n\`\`\`json\n${jsonContent}\n\`\`\`\n\n**Filename:** ${filename}`;
    const url = `https://github.com/kikoso/llm-skills-registry/issues/new?title=Skill+Submission:+${encodeURIComponent(skill.name)}&body=${encodeURIComponent(body)}&labels=skill-submission`;
    
    window.open(url, '_blank');
  };

  return (
    <div className="container">
      <Head>
        <title>List a skill | FindSkills.dev</title>
        <link rel="icon" href="/favicon.svg" type="image/svg+xml" />
      </Head>

      <Masthead current="submit" title="List your skill">
        <p className="intro">
          Fill this in and GitHub opens with your listing written out. Press “Submit new issue” there and it becomes a pull request.
        </p>
      </Masthead>

      <main>
        <form className="submit-form" onSubmit={generateGitHubUrl}>
          <div className="field field-name">
            <label htmlFor="name">Name</label>
            <input id="name" name="name" placeholder="GitHub Assistant" required />
          </div>
          <div className="field field-description">
            <label htmlFor="description">What an agent can do with it</label>
            <textarea id="description" name="description" required rows="4" />
          </div>
          <div className="field field-author">
            <label htmlFor="author">Author</label>
            <input id="author" name="author" placeholder="Your name or handle" required />
          </div>
          <div className="field field-version">
            <label htmlFor="version">Version</label>
            <input id="version" name="version" placeholder="1.0.0" pattern="\d+\.\d+\.\d+" title="Three numbers, like 1.0.0" required />
          </div>
          <div className="field field-manifestUrl">
            <label htmlFor="manifestUrl">Link to the raw SKILL.md or JSON file</label>
            <input id="manifestUrl" name="manifestUrl" placeholder="https://raw.githubusercontent.com/..." type="url" required />
          </div>
          <div className="field field-homepageUrl">
            <label htmlFor="homepageUrl">Docs link (optional)</label>
            <input id="homepageUrl" name="homepageUrl" placeholder="https://github.com/your-repo" type="url" />
          </div>
          <div className="field field-tags">
            <label htmlFor="tags">Subjects, separated by commas</label>
            <input id="tags" name="tags" placeholder="devtools, web" />
          </div>
          <button type="submit" className="solid">Continue on GitHub</button>
        </form>
      </main>
    </div>
  );
}
