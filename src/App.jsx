import { useState } from 'react';
import Layout from './components/Layout';
import PortfolioView from './views/PortfolioView';
import ProjectView from './views/ProjectView';
import CompareView from './views/CompareView';
import TeamView from './views/TeamView';

export default function App() {
  const [tab, setTab] = useState('portfolio');

  return (
    <Layout activeTab={tab} onTabChange={setTab}>
      {tab === 'portfolio' && <PortfolioView />}
      {tab === 'benestare' && <ProjectView projectName="Benestare" />}
      {tab === 'blt' && <ProjectView projectName="Bosques Las Tapias" />}
      {tab === 'b5' && <ProjectView projectName="Boulevard 5" />}
      {tab === 'compare' && <CompareView />}
      {tab === 'team' && <TeamView />}
    </Layout>
  );
}
