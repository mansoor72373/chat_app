import { Provider } from 'react-redux';
import { store } from './store';
import { useAppSelector } from './store/hooks';
import ThreadSidebar from './components/sidebar/ThreadSidebar';
import ChatWindow from './components/chat/ChatWindow';

function Layout() {
  const sidebarOpen = useAppSelector((s) => s.ui.sidebarOpen);

  return (
    <div className="flex h-screen overflow-hidden bg-gray-950">
      {sidebarOpen && <ThreadSidebar />}
      <main className="flex-1 overflow-hidden">
        <ChatWindow />
      </main>
    </div>
  );
}

export default function App() {
  return (
    <Provider store={store}>
      <Layout />
    </Provider>
  );
}
