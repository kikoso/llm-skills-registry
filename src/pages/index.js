import Head from 'next/head';
import { useEffect, useMemo, useRef, useState } from 'react';
import Masthead from '../components/Masthead';
import registry from '../registry.json';

const byName = (a, b) => a.name.localeCompare(b.name, 'en', { sensitivity: 'base' });

function Listing({ skill, onTag }) {
  const [state, setState] = useState('idle');
  const timer = useRef();
  useEffect(() => () => clearTimeout(timer.current), []);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(skill.manifestUrl);
      setState('copied');
    } catch {
      setState('failed');
    }
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setState('idle'), 2500);
  };

  return (
    <li className="listing">
      <div className="listing-line">
        <h3>{skill.name}</h3>
        <span className="leader" aria-hidden="true" />
        <span className="author">{skill.author}</span>
      </div>
      <p>{skill.description}</p>
      <div className="listing-links">
        <button type="button" onClick={copy} aria-live="polite" aria-label={state === 'idle' ? `Copy link to ${skill.name}` : undefined}>
          {state === 'copied' ? 'Link copied' : state === 'failed' ? 'Copy blocked, open the file' : 'Copy link'}
        </button>
        <a href={skill.manifestUrl} target="_blank" rel="noopener noreferrer" aria-label={`Open the file for ${skill.name}`}>Open file</a>
        {skill.homepageUrl && (
          <a href={skill.homepageUrl} target="_blank" rel="noopener noreferrer" aria-label={`Docs for ${skill.name}`}>Docs</a>
        )}
        <span className="listing-tags">
          {skill.tags?.map(tag => (
            <button key={tag} type="button" onClick={() => onTag(tag)} aria-label={`Show ${tag} skills`}>{tag}</button>
          ))}
        </span>
      </div>
    </li>
  );
}

export default function Home() {
  const [search, setSearch] = useState('');
  const [selectedTag, setSelectedTag] = useState(null);

  const tagCounts = useMemo(() => {
    const counts = {};
    registry.forEach(skill => skill.tags?.forEach(tag => { counts[tag] = (counts[tag] || 0) + 1; }));
    return Object.entries(counts).sort(([a], [b]) => a.localeCompare(b));
  }, []);

  const filteredSkills = useMemo(() => {
    return registry.filter(skill => {
      const matchesSearch = 
        skill.name.toLowerCase().includes(search.toLowerCase()) ||
        skill.description.toLowerCase().includes(search.toLowerCase()) ||
        skill.author.toLowerCase().includes(search.toLowerCase());
      
      const matchesTag = !selectedTag || skill.tags?.includes(selectedTag);
      
      return matchesSearch && matchesTag;
    });
  }, [search, selectedTag]);

  const letters = useMemo(() => {
    const groups = {};
    [...filteredSkills].sort(byName).forEach(skill => {
      const letter = skill.name[0].toUpperCase();
      (groups[letter] = groups[letter] || []).push(skill);
    });
    return Object.entries(groups);
  }, [filteredSkills]);

  const chooseTag = (tag) => {
    setSelectedTag(tag);
    window.scrollTo({ top: 0 });
  };

  const clear = () => {
    setSearch('');
    setSelectedTag(null);
  };

  return (
    <div className="container">
      <Head>
        <title>FindSkills.dev | LLM Skill Registry</title>
        <meta name="description" content="Discover and install verified skills for your AI agents and LLMs." />
        <link rel="icon" href="/favicon.svg" type="image/svg+xml" />
        
        {/* Open Graph / Facebook */}
        <meta property="og:type" content="website" />
        <meta property="og:url" content="https://findskills.dev/" />
        <meta property="og:title" content="FindSkills.dev | LLM Skill Registry" />
        <meta property="og:description" content="Discover and install verified skills for your AI agents and LLMs." />
        <meta property="og:image" content="https://findskills.dev/og-image.png" />

        {/* Twitter */}
        <meta property="twitter:card" content="summary_large_image" />
        <meta property="twitter:url" content="https://findskills.dev/" />
        <meta property="twitter:title" content="FindSkills.dev | LLM Skill Registry" />
        <meta property="twitter:description" content="Discover and install verified skills for your AI agents and LLMs." />
        <meta property="twitter:image" content="https://findskills.dev/og-image.png" />
      </Head>

      <Masthead current="directory" title="Skills for AI agents, listed A to Z">
        <label className="search">
          <span>Find a skill</span>
          <input
            type="search"
            placeholder="Name, author or what it does"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </label>
        <div className="subjects" role="group" aria-label="Subjects">
          <button type="button" aria-pressed={!selectedTag} onClick={() => setSelectedTag(null)}>
            all <span>{registry.length}</span>
          </button>
          {tagCounts.map(([tag, count]) => (
            <button key={tag} type="button" aria-pressed={selectedTag === tag} onClick={() => setSelectedTag(tag)}>
              {tag} <span>{count}</span>
            </button>
          ))}
        </div>
      </Masthead>

      <main>
        <p className="visually-hidden" role="status">
          {filteredSkills.length} {filteredSkills.length === 1 ? 'skill' : 'skills'} listed
        </p>
        <div className={`directory${filteredSkills.length < 7 ? ' directory-short' : ''}`}>
          {letters.map(([letter, skills]) => (
            <section key={letter}>
              <h2>{letter}</h2>
              <ul>
                {skills.map(skill => <Listing key={skill.name} skill={skill} onTag={chooseTag} />)}
              </ul>
            </section>
          ))}
        </div>
        {filteredSkills.length === 0 && (
          <div className="no-results">
            <p>Nothing is listed under that. Try a shorter word or another subject.</p>
            <button type="button" className="solid" onClick={clear}>Show all skills</button>
          </div>
        )}
      </main>
    </div>
  );
}
