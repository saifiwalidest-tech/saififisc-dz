import React from 'react';
import { Layout } from './components/Layout';
import { SearchModal } from './components/SearchModal';
import { AppProvider, useApp } from './context/AppContext';
import { AdminPage } from './pages/AdminPage';
import { AssistantPage } from './pages/AssistantPage';
import { CalendarPage } from './pages/CalendarPage';
import { DashboardPage } from './pages/DashboardPage';
import { FormsPage } from './pages/FormsPage';
import { GuidesPage } from './pages/GuidesPage';
import { ScfPage } from './pages/ScfPage';
import { SimulatorsPage } from './pages/SimulatorsPage';
import { SourcesPage } from './pages/SourcesPage';
import { TaxesPage } from './pages/TaxesPage';
import { UpdatesPage } from './pages/UpdatesPage';

const RouterView: React.FC = () => {
  const { route } = useApp();
  const parts = route.split('/').filter(Boolean);
  const root = parts[0] || '';
  const param = parts[1];

  switch (root) {
    case '':
      return <DashboardPage />;
    case 'impots':
      return <TaxesPage slug={param} />;
    case 'formulaires':
      return <FormsPage slug={param} />;
    case 'calendrier':
      return <CalendarPage />;
    case 'simulateurs':
      return <SimulatorsPage initialId={param} />;
    case 'scf':
      return <ScfPage />;
    case 'guides':
      return <GuidesPage slug={param} />;
    case 'mises-a-jour':
      return <UpdatesPage />;
    case 'assistant':
      return <AssistantPage />;
    case 'admin':
      return <AdminPage />;
    case 'sources':
      return <SourcesPage />;
    default:
      return <DashboardPage />;
  }
};

export const App: React.FC = () => (
  <AppProvider>
    <Layout>
      <RouterView />
    </Layout>
    <SearchModal />
  </AppProvider>
);

export default App;
