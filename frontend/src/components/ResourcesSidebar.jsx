const ResourcesSidebar = () => {
  const resources = [
    {
      id: 'departments',
      title: 'Department Knowledge',
      description: 'Explore medical knowledge organized by specialty and department.',
      icon: DepartmentsIcon,
      iconClass: 'resource-card--departments',
      tags: ['Cardiology', 'Neurology', 'Orthopedics', 'Dermatology', 'Pediatrics', 'Psychiatry'],
      path: '/knowledge',
    },
    {
      id: 'diseases',
      title: 'Disease Library',
      description: 'Learn about medical conditions, symptoms, causes, and treatments.',
      icon: DiseasesIcon,
      iconClass: 'resource-card--diseases',
      tags: ['Cardiovascular', 'Neurological', 'Respiratory', 'Endocrine', 'Infectious', 'Autoimmune'],
      path: '/diseases',
    },
    {
      id: 'medicines',
      title: 'Medicine Guide',
      description: 'Get information about medications, dosages, and interactions.',
      icon: MedicinesIcon,
      iconClass: 'resource-card--medicines',
      tags: ['Prescription', 'OTC', 'Supplements', 'Interactions', 'Side Effects', 'Dosage'],
      path: '/medicines',
    },
  ];

  const quickTools = [
    {
      id: 'analyzer',
      title: 'Symptom Analyzer',
      description: 'Analyze your symptoms and get educational health guidance.',
      icon: AnalyzerIcon,
      iconClass: 'resource-card--analyzer',
      path: '/analyze',
    },
    {
      id: 'history',
      title: 'View History',
      description: 'Review your past analyses and chat conversations.',
      icon: HistoryIcon,
      iconClass: 'resource-card--history',
      path: '/history',
    },
  ];

  return (
    <aside className="dashboard-resources" aria-label="Health resources">
      <header className="resources-header">
        <h2 className="resources-header__title">Health Resources</h2>
      </header>

      <div className="resources-content">
        <section className="resources-section" aria-labelledby="health-resources-title">
          <h2 id="health-resources-title" className="resources-section__title">Health Resources</h2>
          {resources.map((resource) => (
            <a
              key={resource.id}
              href={resource.path}
              className={`resource-card ${resource.iconClass}`}
              role="button"
            >
              <div className="resource-card__header">
                <div className={`resource-card__icon ${resource.iconClass}`} aria-hidden="true">
                  <resource.icon />
                </div>
                <div>
                  <h3 className="resource-card__title">{resource.title}</h3>
                  <p className="resource-card__description">{resource.description}</p>
                </div>
                <div className="resource-card__arrow" aria-hidden="true">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" width="14" height="14" aria-hidden="true">
                    <path d="M5 12h14" />
                    <polyline points="13 5 19 12 5 12" />
                  </svg>
                </div>
              </div>
              <div className="resource-card__tags" aria-label="Categories">
                {resource.tags.slice(0, 4).map((tag, i) => (
                  <span key={i} className="resource-tag">{tag}</span>
                ))}
                {resource.tags.length > 4 && (
                  <span className="resource-tag">+{resource.tags.length - 4} more</span>
                )}
              </div>
            </a>
          ))}
        </section>

        <section className="resources-section" aria-labelledby="quick-tools-title">
          <h2 id="quick-tools-title" className="resources-section__title">Quick Tools</h2>
          {quickTools.map((tool) => (
            <a
              key={tool.id}
              href={tool.path}
              className={`resource-card ${tool.iconClass}`}
              role="button"
            >
              <div className="resource-card__header">
                <div className={`resource-card__icon ${tool.iconClass}`} aria-hidden="true">
                  <tool.icon />
                </div>
                <div>
                  <h3 className="resource-card__title">{tool.title}</h3>
                  <p className="resource-card__description">{tool.description}</p>
                </div>
                <div className="resource-card__arrow" aria-hidden="true">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" width="14" height="14" aria-hidden="true">
                    <path d="M5 12h14" />
                    <polyline points="13 5 19 12 5 12" />
                  </svg>
                </div>
              </div>
            </a>
          ))}
        </section>

        {/* Motivational Card */}
        <div className="resources-motivation">
          <div className="resources-motivation__icon" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" width="24" height="24" aria-hidden="true">
              <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.14-1.14a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06" />
              <path d="M12 19.5l1.5 1.5" />
            </svg>
          </div>
          <p className="resources-motivation__text">Better Knowledge.<br />Healthier Tomorrow.</p>
        </div>
      </div>
    </aside>
  );
};

const DepartmentsIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" width="22" height="22" aria-hidden="true">
    <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
    <polyline points="9 22 9 12 15 12 15 22" />
  </svg>
);

const DiseasesIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" width="22" height="22" aria-hidden="true">
    <path d="M12 22c5.523 0 10-4.477 10-10S17.523 2 12 2 2 6.477 2 12s4.477 10 10 10z" />
    <path d="M12 6v6l4 2" />
  </svg>
);

const MedicinesIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" width="22" height="22" aria-hidden="true">
    <path d="M21 10V6a2 2 0 0 0-2-2h-6.5" />
    <path d="M2.5 4.5a2.5 2.5 0 0 1 3-3h12a4.5 4.5 0 0 1 0 9H6.5" />
  </svg>
);

const AnalyzerIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" width="22" height="22" aria-hidden="true">
    <circle cx="11" cy="11" r="8" />
    <line x1="21" y1="21" x2="16.65" y2="16.65" />
    <line x1="11" y1="8" x2="11" y2="14" />
    <line x1="8" y1="11" x2="14" y2="11" />
  </svg>
);

const HistoryIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" width="22" height="22" aria-hidden="true">
    <circle cx="12" cy="12" r="10" />
    <polyline points="12 6 12 12 16 14" />
  </svg>
);

export default ResourcesSidebar;